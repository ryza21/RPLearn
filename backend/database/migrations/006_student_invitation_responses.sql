ALTER TABLE mentor_invitations
  ADD COLUMN IF NOT EXISTS rejected_at TIMESTAMP WITH TIME ZONE;

ALTER TABLE mentor_invitations
  DROP CONSTRAINT IF EXISTS mentor_invitations_status_check;

ALTER TABLE mentor_invitations
  ADD CONSTRAINT mentor_invitations_status_check
  CHECK (status IN ('pending', 'used', 'expired', 'revoked', 'rejected'));
