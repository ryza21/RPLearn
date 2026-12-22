import { pool, query } from '../config/db.js';

export async function getStudentInvitations(req, res, next) {
  try {
    const result = await query(
      `SELECT inv.id, inv.status, inv.created_at, inv.expires_at,
              mentor.name AS mentor_name,
              mp.mentor_type,
              COALESCE(mp.school_name, mp.university_name) AS institution_name,
              student_profile.student_type,
              (student_profile.user_id IS NOT NULL) AS has_student_profile
       FROM mentor_invitations inv
       JOIN users student ON student.id = $1
       JOIN users mentor ON mentor.id = inv.mentor_id
       LEFT JOIN mentor_profiles mp ON mp.user_id = mentor.id
       LEFT JOIN student_profiles student_profile ON student_profile.user_id = student.id
       WHERE LOWER(inv.student_email) = LOWER(student.email)
         AND inv.status = 'pending'
         AND inv.expires_at > NOW()
       ORDER BY inv.created_at DESC`,
      [req.user.id]
    );

    res.status(200).json({
      success: true,
      status: 'success',
      count: result.rowCount,
      data: result.rows,
    });
  } catch (error) {
    next(error);
  }
}

async function respondToInvitation(req, res, next, response) {
  const invitationId = Number(req.params.id);
  if (!Number.isSafeInteger(invitationId) || invitationId < 1) {
    return res.status(400).json({
      success: false,
      status: 'error',
      message: 'ID undangan tidak valid.',
    });
  }

  let client;
  let transactionOpen = false;

  try {
    client = await pool.connect();
    await client.query('BEGIN');
    transactionOpen = true;
    await client.query('SELECT id FROM users WHERE id = $1 FOR UPDATE', [req.user.id]);

    const result = await client.query(
      `SELECT inv.id, inv.status, inv.expires_at, inv.mentor_id,
              mentor.role AS mentor_role,
              mentor.account_status AS mentor_account_status,
              mentor.email_verified_at AS mentor_email_verified_at,
              mentor.phone_verified_at AS mentor_phone_verified_at,
              mp.approval_status AS mentor_approval_status
       FROM mentor_invitations inv
       JOIN users student ON student.id = $2
       JOIN users mentor ON mentor.id = inv.mentor_id
       LEFT JOIN mentor_profiles mp ON mp.user_id = mentor.id
       WHERE inv.id = $1
         AND LOWER(inv.student_email) = LOWER(student.email)
       FOR UPDATE OF inv`,
      [invitationId, req.user.id]
    );

    if (result.rows.length === 0) {
      await client.query('ROLLBACK');
      transactionOpen = false;
      return res.status(404).json({
        success: false,
        status: 'error',
        message: 'Undangan tidak ditemukan untuk akun Anda.',
      });
    }

    const invitation = result.rows[0];
    if (invitation.status !== 'pending') {
      await client.query('ROLLBACK');
      transactionOpen = false;
      return res.status(409).json({
        success: false,
        status: 'error',
        message: 'Undangan ini sudah tidak menunggu konfirmasi.',
      });
    }

    if (new Date(invitation.expires_at).getTime() <= Date.now()) {
      await client.query(
        "UPDATE mentor_invitations SET status = 'expired' WHERE id = $1",
        [invitationId]
      );
      await client.query('COMMIT');
      transactionOpen = false;
      return res.status(410).json({
        success: false,
        status: 'error',
        message: 'Undangan ini sudah kedaluwarsa.',
      });
    }

    if (response === 'accept') {
      const mentorIsActive =
        invitation.mentor_role === 'mentor' &&
        invitation.mentor_account_status === 'active' &&
        invitation.mentor_email_verified_at !== null &&
        invitation.mentor_phone_verified_at !== null &&
        invitation.mentor_approval_status === 'approved';

      if (!mentorIsActive) {
        await client.query('ROLLBACK');
        transactionOpen = false;
        return res.status(409).json({
          success: false,
          status: 'error',
          message: 'Mentor pemilik undangan tidak aktif atau belum disetujui.',
        });
      }

      const profileResult = await client.query(
        'SELECT mentor_id FROM student_profiles WHERE user_id = $1 FOR UPDATE',
        [req.user.id]
      );
      if (profileResult.rows.length === 0) {
        const studentType = req.body?.student_type;
        if (!['school', 'university'].includes(studentType)) {
          await client.query('ROLLBACK');
          transactionOpen = false;
          return res.status(400).json({
            success: false,
            status: 'error',
            message: 'Pilih jenis Pelajar sebelum menerima undangan.',
          });
        }

        await client.query(
          `INSERT INTO student_profiles (user_id, student_type, mentor_id)
           VALUES ($1, $2, $3)`,
          [req.user.id, studentType, invitation.mentor_id]
        );
      } else {
        const currentMentorId = profileResult.rows[0].mentor_id;
        if (currentMentorId && Number(currentMentorId) !== Number(invitation.mentor_id)) {
          await client.query('ROLLBACK');
          transactionOpen = false;
          return res.status(409).json({
            success: false,
            status: 'error',
            message: 'Akun Anda sudah terhubung dengan Mentor lain.',
          });
        }

        await client.query(
          'UPDATE student_profiles SET mentor_id = $1 WHERE user_id = $2',
          [invitation.mentor_id, req.user.id]
        );
      }

      await client.query(
        `UPDATE mentor_invitations
         SET status = 'used', used_by_user_id = $1, used_at = NOW()
         WHERE id = $2`,
        [req.user.id, invitationId]
      );
    } else {
      await client.query(
        `UPDATE mentor_invitations
         SET status = 'rejected', rejected_at = NOW()
         WHERE id = $1`,
        [invitationId]
      );
    }

    await client.query('COMMIT');
    transactionOpen = false;

    return res.status(200).json({
      success: true,
      status: 'success',
      message: response === 'accept'
        ? 'Undangan diterima. Anda sudah bergabung ke ruang belajar.'
        : 'Undangan ditolak.',
      data: { id: invitationId, status: response === 'accept' ? 'used' : 'rejected' },
    });
  } catch (error) {
    if (transactionOpen) {
      try {
        await client.query('ROLLBACK');
      } catch (rollbackError) {
        return next(rollbackError);
      }
    }
    return next(error);
  } finally {
    client?.release();
  }
}

export function acceptStudentInvitation(req, res, next) {
  return respondToInvitation(req, res, next, 'accept');
}

export function rejectStudentInvitation(req, res, next) {
  return respondToInvitation(req, res, next, 'reject');
}
