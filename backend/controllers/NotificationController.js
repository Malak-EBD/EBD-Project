const Notification = require("../models/Notification");

// GET /api/notifications?unread=true
exports.getNotifications = async (req, res) => {
  try {
    const filter = { user: req.userId };
    if (req.query.unread === "true") filter.isRead = false;
    const notifications = await Notification.find(filter).sort({ createdAt: -1 });
    res.json(notifications);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// PUT /api/notifications/:id/read
exports.markAsRead = async (req, res) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, user: req.userId },
      { isRead: true },
      { new: true }
    );
    if (!notification) return res.status(404).json({ message: "Notification not found" });
    res.json(notification);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};