import { subscribeToNotificationStream } from '../services/notificationStreamService.js';

export function streamNotifications(req, res) {
  res.status(200).set({
    'Content-Type': 'text/event-stream; charset=utf-8',
    'Cache-Control': 'no-cache, no-transform',
    Connection: 'keep-alive',
    'X-Accel-Buffering': 'no',
  });
  res.flushHeaders();

  const unsubscribe = subscribeToNotificationStream(req.user.id, res);
  const heartbeat = setInterval(() => {
    if (!res.destroyed && !res.writableEnded) res.write(': keep-alive\n\n');
  }, 25000);

  res.on('close', () => {
    clearInterval(heartbeat);
    unsubscribe();
  });
}
