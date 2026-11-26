import Notification from '../models/Notification.js';
import ApiError from '../utils/ApiError.js';
import { getPagination, paginationMeta } from '../utils/pagination.js';
import { markAllReadForUser } from '../services/notificationService.js';

export async function listNotifications(req, res) {
  const { page, limit, skip } = getPagination(req.query, { defaultLimit: 20, maxLimit: 50 });
  const filter = { recipientId: req.user._id };
  if (req.query.unreadOnly === 'true') filter.isRead = false;

  const [notifications, total] = await Promise.all([
    Notification.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate({ path: 'visitId', select: 'visitReference status purpose checkInAt badgeNumber' })
      .lean(),
    Notification.countDocuments(filter),
  ]);

  res.json({ data: notifications, meta: paginationMeta({ page, limit, total }) });
}

export async function unreadCount(req, res) {
  const count = await Notification.countDocuments({ recipientId: req.user._id, isRead: false });
  res.json({ data: { unreadCount: count } });
}

export async function markRead(req, res) {
  const notification = await Notification.findOneAndUpdate(
    { _id: req.params.id, recipientId: req.user._id },
    { $set: { isRead: true } },
    { new: true }
  );
  if (!notification) throw ApiError.notFound('Notification not found');
  res.json({ data: notification });
}

export async function markAllRead(req, res) {
  await markAllReadForUser(req.user._id);
  res.json({ data: { message: 'All notifications marked as read.' } });
}
