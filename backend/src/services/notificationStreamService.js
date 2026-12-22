const streamsByUser = new Map();

function writeEvent(response, eventName, data) {
  if (response.writableEnded || response.destroyed) return false;

  try {
    response.write(`event: ${eventName}\ndata: ${JSON.stringify(data)}\n\n`);
    return true;
  } catch {
    return false;
  }
}

export function subscribeToNotificationStream(userId, response) {
  const key = String(userId);
  let userStreams = streamsByUser.get(key);
  if (!userStreams) {
    userStreams = new Set();
    streamsByUser.set(key, userStreams);
  }
  userStreams.add(response);
  writeEvent(response, 'connected', {});

  return () => {
    userStreams.delete(response);
    if (userStreams.size === 0) streamsByUser.delete(key);
  };
}

export function publishNotificationEvent(userId, eventName, data) {
  const userStreams = streamsByUser.get(String(userId));
  if (!userStreams) return;

  for (const response of userStreams) {
    if (!writeEvent(response, eventName, data)) userStreams.delete(response);
  }
  if (userStreams.size === 0) streamsByUser.delete(String(userId));
}

export function publishCreatedNotification(notification) {
  if (!notification?.user_id) return;

  const { id, type, title, message, is_read, created_at } = notification;
  publishNotificationEvent(notification.user_id, 'notification', {
    action: 'created',
    notification: { id, type, title, message, is_read, created_at },
  });
}
