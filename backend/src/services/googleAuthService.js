import { randomBytes } from 'node:crypto';
import bcrypt from 'bcryptjs';
import { OAuth2Client } from 'google-auth-library';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { pool } from '../config/db.js';
import { lockInvitationForRegistration, markInvitationUsed } from './invitationService.js';
import { notifyStudentJoinedInvitation } from './notificationEventService.js';
import { publishCreatedNotification } from './notificationStreamService.js';

const ALLOWED_ISSUERS = new Set(['accounts.google.com', 'https://accounts.google.com']);

let oauthClient = null;
let testVerifierOverride = null;

export function _setGoogleVerifierForTest(verifierFn) {
  if (process.env.NODE_ENV === 'test' || process.env.RPLEARN_TEST_CAPTURE === 'true') {
    testVerifierOverride = verifierFn;
  }
}

export function isGoogleOAuthConfigured() {
  return Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET);
}

function getOAuthClient() {
  if (!oauthClient) {
    oauthClient = new OAuth2Client(env.GOOGLE_CLIENT_ID, env.GOOGLE_CLIENT_SECRET);
  }
  return oauthClient;
}

export async function getGoogleProfileFromAuthorizationCode(code) {
  if (!code || typeof code !== 'string' || code.trim().length < 10) {
    const err = new Error('Kode otorisasi Google tidak valid.');
    err.status = 400;
    throw err;
  }

  if (!isGoogleOAuthConfigured()) {
    const err = new Error('Google OAuth belum dikonfigurasi di server (GOOGLE_CLIENT_ID dan GOOGLE_CLIENT_SECRET wajib disetel).');
    err.status = 503;
    throw err;
  }

  let redirectUri;
  try {
    redirectUri = new URL(env.FRONTEND_URL).origin;
  } catch {
    const err = new Error('URL frontend untuk pertukaran token Google tidak valid.');
    err.status = 503;
    throw err;
  }

  try {
    const { tokens } = await getOAuthClient().getToken({
      code: code.trim(),
      redirect_uri: redirectUri,
    });
    if (!tokens.id_token) throw new Error('Google tidak mengembalikan ID token.');
    return verifyGoogleIdToken(tokens.id_token);
  } catch (err) {
    if (err.status) throw err;
    const invalidCodeError = new Error('Kode otorisasi Google tidak valid atau telah kedaluwarsa.');
    invalidCodeError.status = 401;
    throw invalidCodeError;
  }
}

/**
 * Verifikasi Google ID Token secara kriptografis di sisi backend:
 * - Signature (Google JWKS via google-auth-library)
 * - Audience (aud === GOOGLE_CLIENT_ID)
 * - Issuer (accounts.google.com / https://accounts.google.com)
 * - Expiry (exp > now)
 * - Email verified (email_verified === true)
 */
export async function verifyGoogleIdToken(idToken) {
  if (!idToken || typeof idToken !== 'string' || idToken.trim().length < 20) {
    const err = new Error('Google ID token tidak valid.');
    err.status = 400;
    throw err;
  }

  let payload;

  if (testVerifierOverride) {
    payload = await testVerifierOverride(idToken.trim());
  } else {
    if (!isGoogleOAuthConfigured()) {
      const err = new Error('Google OAuth belum dikonfigurasi di server (GOOGLE_CLIENT_ID dan GOOGLE_CLIENT_SECRET wajib disetel).');
      err.status = 503;
      throw err;
    }

    if (!oauthClient) {
      oauthClient = new OAuth2Client(env.GOOGLE_CLIENT_ID, env.GOOGLE_CLIENT_SECRET);
    }

    try {
      const ticket = await oauthClient.verifyIdToken({
        idToken: idToken.trim(),
        audience: env.GOOGLE_CLIENT_ID,
      });
      payload = ticket.getPayload();
    } catch {
      const err = new Error('Google ID token tidak valid atau telah kedaluwarsa.');
      err.status = 401;
      throw err;
    }
  }

  if (!payload || !payload.sub || !payload.email) {
    const err = new Error('Payload Google ID token tidak lengkap.');
    err.status = 401;
    throw err;
  }

  if (!ALLOWED_ISSUERS.has(payload.iss)) {
    const err = new Error('Issuer Google ID token tidak valid.');
    err.status = 401;
    throw err;
  }

  const expectedAud = testVerifierOverride
    ? payload._testExpectedAud || env.GOOGLE_CLIENT_ID
    : env.GOOGLE_CLIENT_ID;
  if (expectedAud && payload.aud !== expectedAud) {
    const err = new Error('Audience Google ID token tidak cocok.');
    err.status = 401;
    throw err;
  }

  if (payload.exp && payload.exp * 1000 < Date.now()) {
    const err = new Error('Google ID token telah kedaluwarsa.');
    err.status = 401;
    throw err;
  }

  if (payload.email_verified !== true) {
    const err = new Error('Email akun Google belum terverifikasi. Tidak dapat digunakan untuk login atau penautan akun.');
    err.status = 403;
    throw err;
  }

  return {
    googleSub: String(payload.sub),
    email: String(payload.email).trim().toLowerCase(),
    name: payload.name || payload.email.split('@')[0],
    picture: payload.picture || null,
  };
}

/**
 * Autentikasi, pendaftaran Pelajar, dan penautan aman akun Google:
 * - Tidak pernah mempercayai email/role dari payload frontend tanpa verifikasi ID token.
 * - Akun baru hanya dibuat untuk email Google terverifikasi dan menyimpan persetujuan syarat.
 * - Kode undangan opsional menghubungkan Pelajar baru ke Mentor pemilik undangan.
 * - Mencegah account takeover: hanya menautkan akun existing jika email_verified=true di Google
 *   DAN akun belum tertaut ke google_sub lain.
 * - Tidak pernah mengizinkan penggantian role existing melalui OAuth.
 * - Tetap menegakkan syarat aktivasi akun (Mentor wajib OTP+approved; Pelajar wajib active).
 */
async function authenticateGoogleProfile(
  googleProfile,
  { invitationCode = null, termsAccepted = false } = {}
) {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');
    let accountCreated = false;
    let createdNotifications = [];

    // 1. Cek berdasarkan google_sub terlebih dahulu
    let userRes = await client.query(
      `SELECT u.id, u.name, u.email, u.phone, u.role, u.avatar_url, u.google_sub, u.auth_provider,
              u.email_verified_at, u.phone_verified_at, u.account_status,
              mp.approval_status, mp.rejection_reason
       FROM users u
       LEFT JOIN mentor_profiles mp ON mp.user_id = u.id
       WHERE u.google_sub = $1
       FOR UPDATE OF u`,
      [googleProfile.googleSub]
    );

    let user = userRes.rows[0] || null;
    let linkedNow = false;

    // 2. Jika belum tertaut via google_sub, cari berdasarkan email terverifikasi
    if (!user) {
      const byEmailRes = await client.query(
        `SELECT u.id, u.name, u.email, u.phone, u.role, u.avatar_url, u.google_sub, u.auth_provider,
                u.email_verified_at, u.phone_verified_at, u.account_status,
                mp.approval_status, mp.rejection_reason
         FROM users u
         LEFT JOIN mentor_profiles mp ON mp.user_id = u.id
         WHERE u.email = $1
         FOR UPDATE OF u`,
        [googleProfile.email]
      );

      if (byEmailRes.rows.length === 0) {
        if (!termsAccepted) {
          const err = new Error('Setujui syarat dan ketentuan untuk membuat akun Pelajar dengan Google.');
          err.status = 400;
          throw err;
        }

        const invitation = invitationCode
          ? await lockInvitationForRegistration(client, invitationCode, googleProfile.email)
          : null;
        const passwordHash = await bcrypt.hash(randomBytes(32).toString('hex'), 10);
        const createdUserRes = await client.query(
          `INSERT INTO users (
             name, email, password_hash, role, avatar_url, google_sub, auth_provider,
             email_verified_at, account_status, terms_accepted_at
           )
           VALUES ($1, $2, $3, 'student', $4, $5, 'google', NOW(), 'active', NOW())
           RETURNING id, name, email, phone, role, avatar_url, google_sub, auth_provider,
                     email_verified_at, phone_verified_at, account_status`,
          [
            googleProfile.name,
            googleProfile.email,
            passwordHash,
            googleProfile.picture,
            googleProfile.googleSub,
          ]
        );
        user = createdUserRes.rows[0];
        accountCreated = true;

        if (invitation) {
          if (invitation.mentor_type === 'teacher') {
            await client.query(
              `INSERT INTO student_profiles (
                 user_id, student_type, mentor_id, education_level, school_name
               )
               VALUES ($1, 'school', $2, $3, $4)`,
              [user.id, invitation.mentor_id, invitation.education_level, invitation.school_name]
            );
          } else if (invitation.mentor_type === 'lecturer') {
            await client.query(
              `INSERT INTO student_profiles (
                 user_id, student_type, mentor_id, university_name, study_program
               )
               VALUES ($1, 'university', $2, $3, $4)`,
              [
                user.id,
                invitation.mentor_id,
                invitation.university_name,
                invitation.study_program,
              ]
            );
          } else {
            const err = new Error('Jenis Mentor pada undangan tidak valid.');
            err.status = 400;
            throw err;
          }

          await markInvitationUsed(client, invitation.id, user.id);
          createdNotifications = await notifyStudentJoinedInvitation(
            {
              mentorId: invitation.mentor_id,
              studentId: user.id,
              studentName: user.name,
              invitationId: invitation.id,
              emailVerified: true,
            },
            client
          );
        }
      } else {
        const candidate = byEmailRes.rows[0];

        // Cegah account takeover jika akun sudah tertaut ke Google sub berbeda
        if (candidate.google_sub && candidate.google_sub !== googleProfile.googleSub) {
          await client.query('ROLLBACK');
          const err = new Error('Akun ini sudah tertaut dengan identitas Google lain.');
          err.status = 409;
          throw err;
        }

        // Cegah account takeover jika akun local belum memverifikasi email sebelumnya (kecuali student pending yang emailnya cocok? Tidak: untuk keamanan maksimal, akun existing harus sudah email_verified_at terisi!)
        if (!candidate.email_verified_at) {
          await client.query('ROLLBACK');
          const err = new Error('Verifikasi email akun RPLearn Anda terlebih dahulu sebelum menautkan Login dengan Google.');
          err.status = 403;
          throw err;
        }

        await client.query(
          `UPDATE users
           SET google_sub = $1,
               auth_provider = CASE WHEN auth_provider = 'local' THEN 'local+google' ELSE auth_provider END,
               avatar_url = COALESCE(avatar_url, $2),
               updated_at = NOW()
           WHERE id = $3`,
          [googleProfile.googleSub, googleProfile.picture, candidate.id]
        );

        user = { ...candidate, google_sub: googleProfile.googleSub };
        linkedNow = true;
      }
    }

    // 3. Tegakkan status aktivasi akun & role existing (tidak pernah mengubah role lewat OAuth)
    if (user.role === 'mentor') {
      if (!user.email_verified_at || !user.phone_verified_at || user.approval_status !== 'approved' || user.account_status !== 'active') {
        await client.query('ROLLBACK');
        const err = new Error('Akun Mentor belum aktif (memerlukan verifikasi email, OTP telepon, dan persetujuan pengelola).');
        err.status = 403;
        throw err;
      }
    } else if (user.account_status !== 'active') {
      await client.query('ROLLBACK');
      const err = new Error('Akun Anda belum aktif atau ditangguhkan.');
      err.status = 403;
      throw err;
    }

    await client.query('COMMIT');
    createdNotifications.forEach(publishCreatedNotification);

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      env.JWT_SECRET,
      { expiresIn: env.JWT_EXPIRES_IN }
    );

    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar_url: user.avatar_url || googleProfile.picture,
        account_status: user.account_status,
        google_linked: true,
      },
      token,
      account_linked: linkedNow,
      account_created: accountCreated,
    };
  } catch (err) {
    try {
      await client.query('ROLLBACK');
    } catch {
      // ignore
    }
    if (
      err.code === '23505' &&
      ['users_email_key', 'uq_users_google_sub'].includes(err.constraint)
    ) {
      err.status = 409;
      err.message = 'Akun Google ini baru saja dibuat. Silakan coba login kembali.';
    }
    throw err;
  } finally {
    client.release();
  }
}

export async function authenticateWithGoogleToken(idToken, options) {
  return authenticateGoogleProfile(await verifyGoogleIdToken(idToken), options);
}

export async function authenticateWithGoogleAuthorizationCode(code, options) {
  return authenticateGoogleProfile(await getGoogleProfileFromAuthorizationCode(code), options);
}
