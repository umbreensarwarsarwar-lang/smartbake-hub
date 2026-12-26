const express = require('express');
const router = express.Router();
const Notification = require('../../models/Notification');
const User = require('../../models/User');
const { protect, authorize } = require('../../middleware/auth');

console.log('✅ Notification routes loaded successfully!');

// ============================================
// GET ALL NOTIFICATIONS (Admin + Staff)
// ============================================
router.get('/', protect, authorize('admin', 'staff'), async (req, res) => {
  try {
    console.log('📡 GET /api/admin/notifications called');
    const notifications = await Notification.find()
      .sort({ createdAt: -1 })
      .populate('sentByUser', 'name email');
    console.log(`✅ Found ${notifications.length} notifications`);
    res.json(notifications);
  } catch (error) {
    console.error('❌ Error fetching notifications:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ============================================
// GET SINGLE NOTIFICATION (Admin + Staff)
// ============================================
router.get('/:id', protect, authorize('admin', 'staff'), async (req, res) => {
  try {
    const notification = await Notification.findById(req.params.id)
      .populate('sentByUser', 'name email');
    if (!notification) {
      return res.status(404).json({ message: 'Notification not found' });
    }
    res.json(notification);
  } catch (error) {
    console.error('❌ Error fetching notification:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ============================================
// CREATE NOTIFICATION (Admin Only)
// ============================================
router.post('/', protect, authorize('admin'), async (req, res) => {
  try {
    console.log('📡 POST /api/admin/notifications called');
    const { type, title, message, recipients, recipientsList, link, priority, image, scheduleDate } = req.body;

    if (!title || !message || !type) {
      return res.status(400).json({ message: 'Title, message and type are required' });
    }

    const validTypes = ['announcement', 'promotion', 'order', 'reminder', 'system'];
    if (!validTypes.includes(type)) {
      return res.status(400).json({ message: 'Invalid notification type' });
    }

    let recipientCount = 0;
    let recipientArray = [];
    
    if (recipientsList && recipientsList.length > 0) {
      recipientArray = recipientsList;
      recipientCount = recipientsList.length;
    } else if (recipients === 'all') {
      const allUsers = await User.find({ role: 'customer' });
      recipientCount = allUsers.length;
      recipientArray = allUsers.map(u => u.email);
    } else if (recipients === 'new') {
      const newUsers = await User.find({ 
        role: 'customer',
        createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) }
      });
      recipientCount = newUsers.length;
      recipientArray = newUsers.map(u => u.email);
    } else if (recipients === 'returning') {
      const returningUsers = await User.find({ 
        role: 'customer',
        orderCount: { $gt: 1 }
      });
      recipientCount = returningUsers.length;
      recipientArray = returningUsers.map(u => u.email);
    }

    const isScheduled = scheduleDate && new Date(scheduleDate) > new Date();

    const newNotification = new Notification({
      type,
      title,
      message,
      sentBy: req.user?.name || 'Admin',
      sentByUser: req.userId,
      status: isScheduled ? 'scheduled' : 'sent',
      recipients: recipientCount,
      recipientsList: recipientArray,
      opened: 0,
      clicked: 0,
      link: link || '',
      priority: priority || 'medium',
      image: image || '',
      isScheduled: isScheduled || false,
      scheduleDate: scheduleDate ? new Date(scheduleDate) : null,
      expiresAt: req.body.expiresAt ? new Date(req.body.expiresAt) : null
    });

    await newNotification.save();
    console.log(`✅ Notification "${title}" ${isScheduled ? 'scheduled' : 'sent'} successfully!`);
    
    res.status(201).json(newNotification);
  } catch (error) {
    console.error('❌ Error creating notification:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ============================================
// UPDATE NOTIFICATION (Admin Only)
// ============================================
router.put('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    console.log(`📡 PUT /api/admin/notifications/${req.params.id}`);
    const { title, message, type, status, priority, link, image, expiresAt } = req.body;

    const notification = await Notification.findById(req.params.id);
    if (!notification) {
      return res.status(404).json({ message: 'Notification not found' });
    }

    if (title) notification.title = title;
    if (message) notification.message = message;
    if (type) notification.type = type;
    if (status) notification.status = status;
    if (priority) notification.priority = priority;
    if (link !== undefined) notification.link = link;
    if (image !== undefined) notification.image = image;
    if (expiresAt) notification.expiresAt = new Date(expiresAt);

    await notification.save();
    console.log(`✅ Notification "${notification.title}" updated successfully!`);
    res.json(notification);
  } catch (error) {
    console.error('❌ Error updating notification:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ============================================
// DELETE NOTIFICATION (Admin Only)
// ============================================
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    console.log(`🗑️ DELETE /api/admin/notifications/${req.params.id}`);
    
    const notification = await Notification.findById(req.params.id);
    if (!notification) {
      return res.status(404).json({ message: 'Notification not found' });
    }

    await notification.deleteOne();
    console.log(`✅ Notification "${notification.title}" deleted successfully!`);
    res.json({ message: 'Notification deleted successfully' });
  } catch (error) {
    console.error('❌ Error deleting notification:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ============================================
// GET NOTIFICATION STATS (Admin + Staff)
// ============================================
router.get('/stats/summary', protect, authorize('admin', 'staff'), async (req, res) => {
  try {
    const totalSent = await Notification.countDocuments({ status: 'sent' });
    const totalScheduled = await Notification.countDocuments({ status: 'scheduled' });
    const totalDrafts = await Notification.countDocuments({ status: 'draft' });
    const totalFailed = await Notification.countDocuments({ status: 'failed' });
    
    const openedResult = await Notification.aggregate([
      { $group: { _id: null, totalOpened: { $sum: '$opened' } } }
    ]);
    const totalOpened = openedResult.length > 0 ? openedResult[0].totalOpened : 0;
    
    const clickedResult = await Notification.aggregate([
      { $group: { _id: null, totalClicked: { $sum: '$clicked' } } }
    ]);
    const totalClicked = clickedResult.length > 0 ? clickedResult[0].totalClicked : 0;

    res.json({
      totalSent,
      totalScheduled,
      totalDrafts,
      totalFailed,
      totalOpened,
      totalClicked
    });
  } catch (error) {
    console.error('❌ Error fetching notification stats:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ============================================
// GET NOTIFICATION TEMPLATES (Admin Only)
// ============================================
router.get('/templates', protect, authorize('admin'), async (req, res) => {
  try {
    const templates = [
      {
        id: 1,
        name: 'Welcome Message',
        subject: 'Welcome to SmartBake! 🎂',
        body: 'Welcome {customerName}! Thank you for joining SmartBake. Use code WELCOME10 for 10% off your first order.'
      },
      {
        id: 2,
        name: 'Order Confirmation',
        subject: 'Order #{orderId} Confirmed 🎉',
        body: 'Dear {customerName}, your order #{orderId} has been confirmed. We will notify you when it\'s ready for delivery.'
      },
      {
        id: 3,
        name: 'Promotion Announcement',
        subject: '🎉 Special Offer Just for You!',
        body: 'Hi {customerName}, enjoy {discount}% off on all {category} items. Use code {code} at checkout.'
      }
    ];
    res.json(templates);
  } catch (error) {
    console.error('❌ Error fetching templates:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ============================================
// MARK NOTIFICATION AS READ (Admin + Staff)
// ============================================
router.put('/:id/read', protect, authorize('admin', 'staff'), async (req, res) => {
  try {
    const notification = await Notification.findById(req.params.id);
    if (!notification) {
      return res.status(404).json({ message: 'Notification not found' });
    }

    if (!notification.readBy.includes(req.userId)) {
      notification.readBy.push(req.userId);
      notification.isRead = true;
      await notification.save();
    }

    res.json({ message: 'Notification marked as read' });
  } catch (error) {
    console.error('❌ Error marking notification as read:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ============================================
// MARK ALL NOTIFICATIONS AS READ (Admin + Staff)
// ============================================
router.put('/read-all', protect, authorize('admin', 'staff'), async (req, res) => {
  try {
    await Notification.updateMany(
      { readBy: { $ne: req.userId } },
      { $addToSet: { readBy: req.userId }, $set: { isRead: true } }
    );
    res.json({ message: 'All notifications marked as read' });
  } catch (error) {
    console.error('❌ Error marking all as read:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ============================================
// GET UNREAD NOTIFICATIONS COUNT (Admin + Staff)
// ============================================
router.get('/unread/count', protect, authorize('admin', 'staff'), async (req, res) => {
  try {
    const count = await Notification.countDocuments({
      readBy: { $ne: req.userId }
    });
    res.json({ count });
  } catch (error) {
    console.error('❌ Error fetching unread count:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;