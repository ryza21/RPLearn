import { Router } from 'express';
import {
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead,
} from '../controllers/notificationController.js';
import { streamNotifications } from '../controllers/notificationStreamController.js';
import { authenticateToken, requireActiveAccount } from '../middleware/auth.js';

const router = Router();

router.use(authenticateToken, requireActiveAccount);

router.get('/stream', streamNotifications);
router.get('/', getNotifications);
router.patch('/read-all', markAllNotificationsRead);
router.patch('/:id/read', markNotificationRead);

export default router;
