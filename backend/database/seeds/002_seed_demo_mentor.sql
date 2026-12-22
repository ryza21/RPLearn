-- Akun lokal untuk menguji alur undangan Mentor.
-- Kredensial hanya untuk development; jangan gunakan di production.
SELECT setval(
  pg_get_serial_sequence('users', 'id'),
  COALESCE((SELECT MAX(id) FROM users), 1),
  true
);

UPDATE users
SET name = 'Mentor RPLearn',
    email = 'mentorrplearn@rplearn.ac.id'
WHERE email = 'mentor.demo@rplearn.ac.id'
  AND role = 'mentor'
  AND NOT EXISTS (
    SELECT 1 FROM users WHERE email = 'mentorrplearn@rplearn.ac.id'
  );

UPDATE users
SET name = 'Mentor RPLearn',
    email = 'mentorrplearn@rplearn.ac.id'
WHERE email = 'mentorrpl@rplearn.ac.id'
  AND role = 'mentor'
  AND NOT EXISTS (
    SELECT 1 FROM users WHERE email = 'mentorrplearn@rplearn.ac.id'
  );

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
VALUES (
  'Mentor RPLearn',
  'mentorrplearn@rplearn.ac.id',
  '$2b$10$mjFRhF/HACKtW7HOxVVaPefKZFVc5TLiZi0srDtMDCMiOS.N/bvB6',
  'mentor',
  '+6281112345678',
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

INSERT INTO mentor_profiles (
  user_id,
  mentor_type,
  education_level,
  school_name,
  identity_document_path,
  identity_document_mime,
  identity_document_size,
  approval_status,
  approved_at
)
SELECT
  id,
  'teacher',
  'SMK',
  'SMK RPLearn Demo',
  'seed/mentor-demo-identity.pdf',
  'application/pdf',
  0,
  'approved',
  NOW()
FROM users
WHERE email = 'mentorrplearn@rplearn.ac.id'
ON CONFLICT (user_id) DO UPDATE
SET mentor_type = EXCLUDED.mentor_type,
    education_level = EXCLUDED.education_level,
    school_name = EXCLUDED.school_name,
    identity_document_path = EXCLUDED.identity_document_path,
    identity_document_mime = EXCLUDED.identity_document_mime,
    identity_document_size = EXCLUDED.identity_document_size,
    approval_status = EXCLUDED.approval_status,
    approved_at = EXCLUDED.approved_at;
