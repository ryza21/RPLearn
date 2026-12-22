import test from 'node:test';
import assert from 'node:assert/strict';
import {
  publishNotificationEvent,
  subscribeToNotificationStream,
} from '../src/services/notificationStreamService.js';

function createStreamResponse() {
  const events = [];
  return {
    events,
    destroyed: false,
    writableEnded: false,
    write(event) {
      events.push(event);
    },
  };
}

test('notification stream only delivers events to the matching user', () => {
  const studentStream = createStreamResponse();
  const otherStream = createStreamResponse();
  const unsubscribe = subscribeToNotificationStream(42, studentStream);
  const unsubscribeOther = subscribeToNotificationStream(43, otherStream);

  publishNotificationEvent(42, 'notification', { action: 'created', notification: { id: 8 } });

  assert.equal(studentStream.events.length, 2);
  assert.match(studentStream.events[1], /"id":8/);
  assert.equal(otherStream.events.length, 1);

  unsubscribe();
  unsubscribeOther();
});
