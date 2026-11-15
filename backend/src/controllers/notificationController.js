import { Notification } from '../models/Notification.js';

/**
 * Programmatic helper to create a persistent notification for a user
 */
export const createNotification = async ({
  recipientId,
  senderId = null,
  senderName = 'PREPTALK System',
  type = 'SYSTEM',
  title,
  message,
  link = '',
  metadata = {}
}) => {
  try {
    if (!recipientId || !title || !message) return null;

    return await Notification.create({
      recipientId,
      senderId,
      senderName,
      type,
      title,
      message,
      link,
      metadata,
      isRead: false
    });
  } catch (error) {
    console.error('[Notification Service] Error creating notification:', error.message);
    return null;
  }
};

/**
 * Get all notifications for the authenticated user
 */
export const getMyNotifications = async (req, res, next) => {
  try {
    const limit = Math.min(Number(req.query.limit) || 30, 100);
    const notifications = await Notification.find({ recipientId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(limit);

    // If new user has zero notifications, seed welcoming and reminder notifications
    if (notifications.length === 0) {
      const welcome = await createNotification({
        recipientId: req.user._id,
        type: 'SYSTEM',
        title: 'Welcome to PREPTALK AI! 🎓',
        message: 'Your AI Study Planner is ready. Upload a syllabus or generate a mock test to begin earning XP.',
        link: '/syllabus'
      });
      const reminder = await createNotification({
        recipientId: req.user._id,
        type: 'DAILY_REMINDER',
        title: 'Daily Study Goal ⏰',
        message: 'Consistent 45-minute daily focus sessions yield 3x higher long-term retention. Check your study plan.',
        link: '/planner'
      });
      if (welcome && reminder) {
        notifications.push(welcome, reminder);
      }
    }

    const unreadCount = await Notification.countDocuments
      ? await Notification.countDocuments({ recipientId: req.user._id, isRead: false })
      : notifications.filter(n => !n.isRead).length;

    res.status(200).json({
      success: true,
      unreadCount,
      notifications
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get unread notification badge count
 */
export const getUnreadCount = async (req, res, next) => {
  try {
    const count = await Notification.countDocuments
      ? await Notification.countDocuments({ recipientId: req.user._id, isRead: false })
      : (await Notification.find({ recipientId: req.user._id, isRead: false })).length;

    res.status(200).json({
      success: true,
      count
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Mark a single notification as read
 */
export const markNotificationAsRead = async (req, res, next) => {
  try {
    const notification = await Notification.findById(req.params.id);
    if (!notification) {
      return res.status(404).json({ success: false, error: 'Notification not found' });
    }

    // Verify ownership
    if (notification.recipientId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, error: 'Unauthorized to modify this notification' });
    }

    notification.isRead = true;
    await notification.save();

    res.status(200).json({
      success: true,
      notification
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Mark all notifications for the authenticated user as read
 */
export const markAllNotificationsAsRead = async (req, res, next) => {
  try {
    if (Notification.updateMany) {
      await Notification.updateMany(
        { recipientId: req.user._id, isRead: false },
        { $set: { isRead: true } }
      );
    } else {
      const items = await Notification.find({ recipientId: req.user._id, isRead: false });
      for (const item of items) {
        item.isRead = true;
        await item.save();
      }
    }

    res.status(200).json({
      success: true,
      message: 'All notifications marked as read'
    });
  } catch (error) {
    next(error);
  }
};
