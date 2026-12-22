-- Akun lokal fiktif untuk mengisi dashboard Mentor demo.
-- Kredensial hanya untuk development; jangan gunakan di production.
INSERT INTO users (
  name,
  email,
  password_hash,
  role,
  phone,
  email_verified_at,
  phone_verified_at,
  account_status,
  terms_accepted_at
)
VALUES
  (
    'Siswa SMK',
    'siswa_smk_01@rplearn.ac.id',
    '$2b$10$mjFRhF/HACKtW7HOxVVaPefKZFVc5TLiZi0srDtMDCMiOS.N/bvB6',
    'student',
    '+6281112345681',
    NOW(),
    NOW(),
    'active',
    NOW()
  ),
  (
    'Siswa SMA',
    'siswa_sma_01@rplearn.ac.id',
    '$2b$10$mjFRhF/HACKtW7HOxVVaPefKZFVc5TLiZi0srDtMDCMiOS.N/bvB6',
    'student',
    '+6281112345682',
    NOW(),
    NOW(),
    'active',
    NOW()
  ),
  (
    'Mahasiswa',
    'mahasiswa_01@rplearn.ac.id',
    '$2b$10$mjFRhF/HACKtW7HOxVVaPefKZFVc5TLiZi0srDtMDCMiOS.N/bvB6',
    'student',
    '+6281112345683',
    NOW(),
    NOW(),
    'active',
    NOW()
  )
ON CONFLICT (email) DO UPDATE
SET name = EXCLUDED.name,
    password_hash = EXCLUDED.password_hash,
    role = EXCLUDED.role,
    phone = EXCLUDED.phone,
    email_verified_at = EXCLUDED.email_verified_at,
    phone_verified_at = EXCLUDED.phone_verified_at,
    account_status = EXCLUDED.account_status,
    terms_accepted_at = EXCLUDED.terms_accepted_at;

INSERT INTO student_profiles (
  user_id,
  student_type,
  mentor_id,
  education_level,
  school_name,
  university_name,
  study_program
)
SELECT
  student.id,
  demo.student_type,
  mentor.id,
  demo.education_level,
  demo.school_name,
  demo.university_name,
  demo.study_program
FROM (
  VALUES
    ('siswa_smk_01@rplearn.ac.id', 'school', 'SMK', 'SMK RPL 01', NULL, NULL),
    ('siswa_sma_01@rplearn.ac.id', 'school', 'SMA', 'SMA RPL 01', NULL, NULL),
    ('mahasiswa_01@rplearn.ac.id', 'university', NULL, NULL, 'Universitas RPL 01', 'Informatika')
) AS demo(email, student_type, education_level, school_name, university_name, study_program)
JOIN users student ON student.email = demo.email AND student.role = 'student'
JOIN users mentor ON mentor.email = 'mentorrplearn@rplearn.ac.id' AND mentor.role = 'mentor'
WHERE true
ON CONFLICT (user_id) DO UPDATE
SET student_type = EXCLUDED.student_type,
    mentor_id = EXCLUDED.mentor_id,
    education_level = EXCLUDED.education_level,
    school_name = EXCLUDED.school_name,
    university_name = EXCLUDED.university_name,
    study_program = EXCLUDED.study_program,
    updated_at = NOW();
