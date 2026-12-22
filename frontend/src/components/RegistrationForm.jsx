import { useState } from 'react';
import { api } from '../services/api';
import { signInWithGoogle } from '../services/googleAuth';
import './RegistrationForm.css';

function UserIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <circle cx="10" cy="6.5" r="2.5" />
      <path d="M4.5 16v-1.5a5.5 5.5 0 0 1 11 0V16Z" />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <rect x="3" y="4.5" width="14" height="11" rx="1.5" />
      <path d="m4 6 6 4.5L16 6" />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <rect x="4" y="8.5" width="12" height="8" rx="1.5" />
      <path d="M6.5 8.5V6a3.5 3.5 0 0 1 7 0v2.5M10 11.5v2" />
    </svg>
  );
}

function AdditionalInput({ label, ...inputProps }) {
  return (
    <label className="registration-control">
      <span>{label}</span>
      <input {...inputProps} />
    </label>
  );
}

function AdditionalSelect({ label, children, ...selectProps }) {
  return (
    <label className="registration-control">
      <span>{label}</span>
      <select {...selectProps}>{children}</select>
    </label>
  );
}

function GoogleIcon() {
  return (
    <svg className="registration-google-icon" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.31v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.09Z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23Z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.18a11 11 0 0 0 0 9.88l3.66-2.84Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.38c1.62 0 3.06.56 4.21 1.65l3.16-3.16C17.45 1.09 14.97 0 12 0A11 11 0 0 0 2.18 7.06l3.66 2.84C6.71 7.3 9.14 4.38 12 4.38Z"
      />
    </svg>
  );
}

export default function RegistrationForm({ onAuthenticated, onLoginClick, invitationCode = '' }) {
  const [step, setStep] = useState('identity');
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirm_password: '',
    phone: '',
    education_level: '',
    school_name: '',
    nis: '',
    nisn: '',
    university_name: '',
    study_program: '',
    nim: '',
    invitation_code: invitationCode,
    nuptk: '',
    nip: '',
    lecturer_identity_type: '',
    lecturer_identity_number: '',
  });
  const [registrationType, setRegistrationType] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [identityDocument, setIdentityDocument] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('error');

  const setField = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
  };
  const isSchoolStudent = registrationType === 'student/school';
  const isUniversityStudent = registrationType === 'student/university';
  const isTeacher = registrationType === 'mentor/teacher';
  const isLecturer = registrationType === 'mentor/lecturer';
  const isMentor = isTeacher || isLecturer;

  const handleGoogleRegistration = async () => {
    setMessage('');
    setIsSubmitting(true);

    try {
      const authorizationCode = await signInWithGoogle();
      const response = await api.googleLogin(authorizationCode, form.invitation_code);
      onAuthenticated(response.data?.user);
    } catch (error) {
      setMessage(error.message || 'Registrasi dengan Google gagal.');
      setMessageType('error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage('');

    if (form.password !== form.confirm_password) {
      setMessage('Konfirmasi kata sandi tidak sama.');
      setMessageType('error');
      return;
    }

    if (step === 'identity') {
      setStep('details');
      return;
    }

    if (!registrationType) {
      setMessage('Pilih jenis akun terlebih dahulu.');
      setMessageType('error');
      return;
    }

    const payload = {
      full_name: form.name,
      email: form.email,
      phone: form.phone,
      password: form.password,
      confirm_password: form.confirm_password,
      terms_accepted: true,
    };

    if (isSchoolStudent) {
      Object.assign(payload, {
        education_level: form.education_level,
        school_name: form.school_name,
        nis: form.nis,
        nisn: form.nisn,
        invitation_code: form.invitation_code,
      });
    } else if (isUniversityStudent) {
      Object.assign(payload, {
        university_name: form.university_name,
        study_program: form.study_program,
        nim: form.nim,
        invitation_code: form.invitation_code,
      });
    } else if (isTeacher) {
      Object.assign(payload, {
        education_level: form.education_level,
        school_name: form.school_name,
        nuptk: form.nuptk,
        nip: form.nip,
      });
    } else if (isLecturer) {
      Object.assign(payload, {
        university_name: form.university_name,
        study_program: form.study_program,
        lecturer_identity_type: form.lecturer_identity_type,
        lecturer_identity_number: form.lecturer_identity_number,
        nip: form.nip,
      });
    }

    setIsSubmitting(true);
    try {
      const response = await api.registerByRole(registrationType, payload, identityDocument);
      setMessage(response.message || 'Pendaftaran berhasil dikirim.');
      setMessageType('success');
      setStep('complete');
    } catch (error) {
      setMessage(error.message || 'Registrasi gagal. Silakan coba lagi.');
      setMessageType('error');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (step === 'complete') {
    return (
      <div className="registration-form">
        <div className="registration-form-heading">
          <h1>Pendaftaran Terkirim</h1>
          <p>{message}</p>
        </div>
        <button className="registration-submit" type="button" onClick={onLoginClick}>
          Kembali ke Login
        </button>
      </div>
    );
  }

  return (
    <div className="registration-form">
      <div className="registration-form-heading">
        <h1>{step === 'identity' ? 'Daftar Akun' : 'Lengkapi Pendaftaran'}</h1>
        <p>
          {step === 'identity'
            ? 'Buat akun baru untuk mulai belajar RPL bersama RPLearn.'
            : 'Pilih jenis akun dan lengkapi data yang diperlukan.'}
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        {step === 'identity' ? (
          <>
            <label className="registration-field">
              <span className="registration-field-icon"><UserIcon /></span>
              <span className="registration-field-label">Nama lengkap</span>
              <input
                autoComplete="name"
                minLength={2}
                required
                value={form.name}
                onChange={setField('name')}
                placeholder="Nama Lengkap"
              />
            </label>

            <label className="registration-field">
              <span className="registration-field-icon"><MailIcon /></span>
              <span className="registration-field-label">Email</span>
              <input
                type="email"
                autoComplete="email"
                required
                value={form.email}
                onChange={setField('email')}
                placeholder="Email"
              />
            </label>

            <label className="registration-field">
              <span className="registration-field-icon"><LockIcon /></span>
              <span className="registration-field-label">Kata sandi</span>
              <input
                type="password"
                autoComplete="new-password"
                minLength={8}
                required
                value={form.password}
                onChange={setField('password')}
                placeholder="Password (minimal 8 karakter)"
              />
            </label>

            <label className="registration-field">
              <span className="registration-field-icon"><LockIcon /></span>
              <span className="registration-field-label">Konfirmasi kata sandi</span>
              <input
                type="password"
                autoComplete="new-password"
                minLength={8}
                required
                value={form.confirm_password}
                onChange={setField('confirm_password')}
                placeholder="Konfirmasi Password"
              />
            </label>
          </>
        ) : (
          <>
            <AdditionalSelect
              label="Jenis akun"
              required
              value={registrationType}
              onChange={(event) => setRegistrationType(event.target.value)}
            >
              <option value="">Pilih jenis akun</option>
              <optgroup label="Pelajar">
                <option value="student/school">Pelajar SMA/SMK</option>
                <option value="student/university">Mahasiswa</option>
              </optgroup>
              <optgroup label="Mentor">
                <option value="mentor/teacher">Guru SMA/SMK</option>
                <option value="mentor/lecturer">Dosen Perguruan Tinggi</option>
              </optgroup>
            </AdditionalSelect>

            <AdditionalInput
              label="Nomor telepon"
              type="tel"
              autoComplete="tel"
              required
              value={form.phone}
              onChange={setField('phone')}
              placeholder="Contoh: 081234567890"
            />

            {(isSchoolStudent || isTeacher) && (
              <>
                <AdditionalSelect
                  label="Jenjang pendidikan"
                  required
                  value={form.education_level}
                  onChange={setField('education_level')}
                >
                  <option value="">Pilih jenjang</option>
                  <option value="SMA">SMA</option>
                  <option value="SMK">SMK</option>
                </AdditionalSelect>
                <AdditionalInput
                  label="Nama sekolah"
                  minLength={3}
                  required
                  value={form.school_name}
                  onChange={setField('school_name')}
                  placeholder="Nama sekolah"
                />
              </>
            )}

            {isSchoolStudent && (
              <>
                <AdditionalInput
                  label="NIS (opsional)"
                  inputMode="numeric"
                  value={form.nis}
                  onChange={setField('nis')}
                  placeholder="NIS"
                />
                <AdditionalInput
                  label="NISN (opsional, 10 digit)"
                  inputMode="numeric"
                  value={form.nisn}
                  onChange={setField('nisn')}
                  placeholder="NISN"
                />
              </>
            )}

            {(isUniversityStudent || isLecturer) && (
              <>
                <AdditionalInput
                  label="Nama perguruan tinggi"
                  minLength={3}
                  required
                  value={form.university_name}
                  onChange={setField('university_name')}
                  placeholder="Nama perguruan tinggi"
                />
                <AdditionalInput
                  label="Program studi"
                  minLength={2}
                  required
                  value={form.study_program}
                  onChange={setField('study_program')}
                  placeholder="Program studi"
                />
              </>
            )}

            {isUniversityStudent && (
              <AdditionalInput
                label="NIM atau NRP"
                minLength={5}
                required
                value={form.nim}
                onChange={setField('nim')}
                placeholder="NIM/NRP"
              />
            )}

            {(isSchoolStudent || isUniversityStudent) && (
              <AdditionalInput
                label="Kode undangan Mentor"
                required
                value={form.invitation_code}
                onChange={setField('invitation_code')}
                placeholder="Masukkan kode undangan"
              />
            )}

            {isTeacher && (
              <>
                <AdditionalInput
                  label="NUPTK (opsional)"
                  inputMode="numeric"
                  value={form.nuptk}
                  onChange={setField('nuptk')}
                  placeholder="NUPTK"
                />
                <AdditionalInput
                  label="NIP (opsional)"
                  inputMode="numeric"
                  value={form.nip}
                  onChange={setField('nip')}
                  placeholder="NIP"
                />
              </>
            )}

            {isLecturer && (
              <>
                <AdditionalSelect
                  label="Jenis identitas dosen"
                  required
                  value={form.lecturer_identity_type}
                  onChange={setField('lecturer_identity_type')}
                >
                  <option value="">Pilih jenis identitas</option>
                  <option value="NIDN">NIDN</option>
                  <option value="NIDK">NIDK</option>
                </AdditionalSelect>
                <AdditionalInput
                  label="Nomor NIDN/NIDK (10 digit)"
                  inputMode="numeric"
                  minLength={10}
                  maxLength={10}
                  required
                  value={form.lecturer_identity_number}
                  onChange={setField('lecturer_identity_number')}
                  placeholder="Nomor identitas dosen"
                />
                <AdditionalInput
                  label="NIP (opsional)"
                  inputMode="numeric"
                  value={form.nip}
                  onChange={setField('nip')}
                  placeholder="NIP"
                />
              </>
            )}

            {isMentor && (
              <AdditionalInput
                label="Dokumen identitas profesi (PDF/JPG/PNG)"
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                required
                onChange={(event) => setIdentityDocument(event.target.files?.[0] || null)}
              />
            )}

            <label className="registration-terms">
              <input
                type="checkbox"
                required
                checked={termsAccepted}
                onChange={(event) => setTermsAccepted(event.target.checked)}
              />
              <span>Saya menyetujui syarat dan ketentuan RPLearn.</span>
            </label>
          </>
        )}

        {message && (
          <p className={`registration-message registration-message--${messageType}`} role="status">
            {message}
          </p>
        )}

        {step === 'identity' ? (
          <button className="registration-submit" type="submit" disabled={isSubmitting}>
            Lanjutkan
          </button>
        ) : (
          <div className="registration-actions">
            <button
              className="registration-back"
              type="button"
              onClick={() => setStep('identity')}
              disabled={isSubmitting}
            >
              Kembali
            </button>
            <button className="registration-submit" type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Memproses...' : 'Daftar'}
            </button>
          </div>
        )}
      </form>

      {step === 'identity' && (
        <>
          <div className="registration-divider"><span>atau</span></div>
          <button
            className="registration-google"
            type="button"
            disabled={isSubmitting}
            onClick={handleGoogleRegistration}
          >
            <GoogleIcon />
            Daftar dengan Google
          </button>
          <p className="registration-google-note">
            Akun Pelajar dibuat otomatis. Dengan melanjutkan, Anda menyetujui syarat dan ketentuan RPLearn.
          </p>
        </>
      )}

      <p className="registration-login-prompt">
        Sudah punya akun?{' '}
        <button type="button" onClick={onLoginClick}>Login</button>
      </p>
    </div>
  );
}
