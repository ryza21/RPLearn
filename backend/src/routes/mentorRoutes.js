import { Router } from 'express';
import {
  getMentorDashboard,
  getMentorProfile,
  updateMentorProfile,
  listAssignedStudents,
  getAssignedStudentDetail,
  getAssignedStudentProgress,
  getAssignedStudentExamResults,
  listMentorInvitations,
  createInvitationHandler,
  resendMentorInvitation,
  getMentorInvitationById,
  revokeMentorInvitation,
} from '../controllers/mentorController.js';
import {
  createMeeting,
  updateMeeting,
  deleteMeeting,
} from '../controllers/materialController.js';
import {
  authenticateToken,
  requireActiveAccount,
  requireRole,
  requireMentorOwnership,
} from '../middleware/auth.js';

const router = Router();

// Endpoint pengajar dapat dipakai akun Mentor maupun Instructor aktif.
router.use(authenticateToken, requireActiveAccount, requireRole('mentor', 'instructor'));

router.get('/dashboard', getMentorDashboard);
router.get('/profile', getMentorProfile);
router.put('/profile', updateMentorProfile);

// Monitoring Pelajar terhubung (ownership-enforced)
router.get('/students', listAssignedStudents);
router.get('/students/:studentId', requireMentorOwnership, getAssignedStudentDetail);
router.get('/students/:studentId/progress', requireMentorOwnership, getAssignedStudentProgress);
router.get('/students/:studentId/exam-results', requireMentorOwnership, getAssignedStudentExamResults);

// Manajemen Undangan Pelajar
router.get('/invitations', listMentorInvitations);
router.post('/invitations', createInvitationHandler);
router.post('/invitations/:id/resend', resendMentorInvitation);
router.get('/invitations/:id', getMentorInvitationById);
router.delete('/invitations/:id', revokeMentorInvitation);

// Pengelolaan modul materi RPL
router.post('/meetings', createMeeting);
router.put('/meetings/:meetingNumber', updateMeeting);
router.delete('/meetings/:meetingNumber', deleteMeeting);

export default router;
