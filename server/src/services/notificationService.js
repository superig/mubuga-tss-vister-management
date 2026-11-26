import Notification from '../models/Notification.js';
import { emitToUser } from '../socket.js';

export async function createArrivalNotification({ visit, visitor, staff }) {
  if (!staff?.userId) return null;

  const organization = visitor.organization ? ` from ${visitor.organization}` : '';
  const notification = await Notification.create({
    recipientId: staff.userId,
    title: 'Visitor waiting at reception',
    message: `${visitor.fullName}${organization} is at reception to see you about "${visit.purpose}". Badge ${visit.badgeNumber || '—'}.`,
    visitId: visit._id,
    type: 'VISITOR_ARRIVAL',
  });

  emitToUser(staff.userId, 'notification:new', notification.toObject());
  return notification;
}

export async function markAllReadForUser(userId) {
  return Notification.updateMany({ recipientId: userId, isRead: false }, { $set: { isRead: true } });
}
