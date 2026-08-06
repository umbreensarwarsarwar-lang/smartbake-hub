// backend/routes/admin/logRoutes.js

const express = require('express');
const router = express.Router();
const SystemLog = require('../../models/SystemLog');
const { auth, isAdmin } = require('../../middleware/auth');

console.log('✅ Log routes loaded successfully!');

// ============================================
// DEBUG ENDPOINT - Check if logs exist
// ============================================
router.get('/debug', auth, isAdmin, async (req, res) => {
  try {
    console.log('📡 GET /api/admin/logs/debug called');
    const count = await SystemLog.countDocuments();
    const sample = await SystemLog.find().limit(2);
    const stats = await SystemLog.getStats();
    
    res.json({
      success: true,
      message: 'Debug endpoint working',
      count: count,
      sample: sample,
      stats: stats,
      hasLogs: count > 0
    });
  } catch (error) {
    console.error('❌ Debug error:', error);
    res.json({ 
      success: false,
      error: error.message 
    });
  }
});

// ============================================
// GET ALL LOGS
// ============================================
router.get('/', auth, isAdmin, async (req, res) => {
  try {
    console.log('📡 GET /api/admin/logs called');
    
    const { 
      type, 
      search, 
      module, 
      startDate, 
      endDate,
      page = 1, 
      limit = 50,
      sort = '-timestamp'
    } = req.query;
    
    // Build query
    let query = {};
    
    if (type && type !== 'all') {
      query.type = type;
    }
    
    if (module && module !== 'all') {
      query.module = module;
    }
    
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { message: { $regex: search, $options: 'i' } },
        { user: { $regex: search, $options: 'i' } }
      ];
    }
    
    if (startDate || endDate) {
      query.timestamp = {};
      if (startDate) {
        query.timestamp.$gte = new Date(startDate);
      }
      if (endDate) {
        query.timestamp.$lte = new Date(endDate);
      }
    }
    
    // Get total count
    const total = await SystemLog.countDocuments(query);
    console.log(`📊 Total logs matching query: ${total}`);
    
    // Get logs with pagination
    const logs = await SystemLog.find(query)
      .sort(sort)
      .skip((parseInt(page) - 1) * parseInt(limit))
      .limit(parseInt(limit));
    
    console.log(`✅ Found ${logs.length} logs (page ${page} of ${Math.ceil(total / limit)})`);
    
    // Get stats
    const stats = await SystemLog.getStats();
    
    // ✅ Return proper structure with data, stats, and pagination
    res.json({
      success: true,
      data: logs,
      stats: stats,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: total,
        pages: Math.ceil(total / limit),
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1
      }
    });
    
  } catch (error) {
    console.error('❌ Error fetching logs:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error', 
      error: error.message 
    });
  }
});

// ============================================
// GET SINGLE LOG
// ============================================
router.get('/:id', auth, isAdmin, async (req, res) => {
  try {
    console.log(`📡 GET /api/admin/logs/${req.params.id}`);
    
    const log = await SystemLog.findById(req.params.id);
    if (!log) {
      return res.status(404).json({ 
        success: false,
        message: 'Log not found' 
      });
    }
    
    res.json({
      success: true,
      data: log
    });
  } catch (error) {
    console.error('❌ Error fetching log:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error', 
      error: error.message 
    });
  }
});

// ============================================
// CREATE LOG
// ============================================
router.post('/', auth, isAdmin, async (req, res) => {
  try {
    console.log('📡 POST /api/admin/logs called');
    const { type, title, message, user, module, metadata } = req.body;
    
    if (!title || !message) {
      return res.status(400).json({ 
        success: false,
        message: 'Title and message are required' 
      });
    }
    
    const log = new SystemLog({
      type: type || 'info',
      title,
      message,
      user: user || 'System',
      userId: req.userId || null,
      ip: req.ip || req.connection?.remoteAddress || '',
      userAgent: req.headers['user-agent'] || '',
      module: module || 'system',
      metadata: metadata || {},
      timestamp: new Date()
    });
    
    await log.save();
    console.log(`✅ Log "${title}" created successfully`);
    
    res.status(201).json({
      success: true,
      message: 'Log created successfully',
      data: log
    });
  } catch (error) {
    console.error('❌ Error creating log:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error', 
      error: error.message 
    });
  }
});

// ============================================
// DELETE LOG
// ============================================
router.delete('/:id', auth, isAdmin, async (req, res) => {
  try {
    console.log(`🗑️ DELETE /api/admin/logs/${req.params.id}`);
    
    const log = await SystemLog.findById(req.params.id);
    if (!log) {
      return res.status(404).json({ 
        success: false,
        message: 'Log not found' 
      });
    }
    
    await log.deleteOne();
    console.log(`✅ Log "${log.title}" deleted successfully`);
    
    res.json({
      success: true,
      message: 'Log deleted successfully'
    });
  } catch (error) {
    console.error('❌ Error deleting log:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error', 
      error: error.message 
    });
  }
});

// ============================================
// CLEAR ALL LOGS
// ============================================
router.delete('/', auth, isAdmin, async (req, res) => {
  try {
    console.log('🗑️ DELETE /api/admin/logs (clear all)');
    
    const result = await SystemLog.deleteMany({});
    console.log(`✅ ${result.deletedCount} logs cleared`);
    
    res.json({
      success: true,
      message: `${result.deletedCount} logs cleared successfully`,
      deletedCount: result.deletedCount
    });
  } catch (error) {
    console.error('❌ Error clearing logs:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error', 
      error: error.message 
    });
  }
});

// ============================================
// CLEAR OLD LOGS
// ============================================
router.delete('/clear-old/:days', auth, isAdmin, async (req, res) => {
  try {
    const days = parseInt(req.params.days) || 30;
    console.log(`🗑️ DELETE /api/admin/logs/clear-old/${days} days`);
    
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);
    
    const result = await SystemLog.deleteMany({ 
      timestamp: { $lt: cutoffDate } 
    });
    
    console.log(`✅ ${result.deletedCount} old logs cleared`);
    
    res.json({
      success: true,
      message: `${result.deletedCount} logs older than ${days} days cleared successfully`,
      deletedCount: result.deletedCount
    });
  } catch (error) {
    console.error('❌ Error clearing old logs:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error', 
      error: error.message 
    });
  }
});

// ============================================
// GET LOG STATS
// ============================================
router.get('/stats/summary', auth, isAdmin, async (req, res) => {
  try {
    console.log('📡 GET /api/admin/logs/stats/summary called');
    
    const stats = await SystemLog.getStats();
    
    // Get recent logs (last 24 hours)
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const recent24h = await SystemLog.countDocuments({
      timestamp: { $gte: yesterday }
    });
    
    // Get logs by module
    const byModule = await SystemLog.aggregate([
      { $group: { _id: '$module', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);
    
    console.log('📊 Stats fetched successfully');
    
    res.json({
      success: true,
      data: {
        ...stats,
        recent24h,
        byModule
      }
    });
  } catch (error) {
    console.error('❌ Error fetching log stats:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error', 
      error: error.message 
    });
  }
});

// ============================================
// EXPORT LOGS
// ============================================
router.get('/export', auth, isAdmin, async (req, res) => {
  try {
    console.log('📡 GET /api/admin/logs/export called');
    
    const { format = 'json', type, search, startDate, endDate } = req.query;
    
    // Build query
    let query = {};
    if (type && type !== 'all') {
      query.type = type;
    }
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { message: { $regex: search, $options: 'i' } }
      ];
    }
    if (startDate || endDate) {
      query.timestamp = {};
      if (startDate) query.timestamp.$gte = new Date(startDate);
      if (endDate) query.timestamp.$lte = new Date(endDate);
    }
    
    const logs = await SystemLog.find(query).sort({ timestamp: -1 });
    console.log(`📤 Exporting ${logs.length} logs as ${format}`);
    
    if (format === 'json') {
      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Content-Disposition', `attachment; filename=logs_${new Date().toISOString().split('T')[0]}.json`);
      return res.json(logs);
    } else if (format === 'csv') {
      // Generate CSV
      const headers = ['Type', 'Title', 'Message', 'User', 'Timestamp', 'Module', 'IP'];
      const rows = logs.map(log => [
        log.type || '',
        `"${(log.title || '').replace(/"/g, '""')}"`,
        `"${(log.message || '').replace(/"/g, '""')}"`,
        `"${(log.user || 'System').replace(/"/g, '""')}"`,
        log.timestamp ? log.timestamp.toISOString() : '',
        log.module || '',
        log.ip || ''
      ]);
      
      let csv = headers.join(',') + '\n';
      rows.forEach(row => {
        csv += row.join(',') + '\n';
      });
      
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename=logs_${new Date().toISOString().split('T')[0]}.csv`);
      return res.send(csv);
    }
    
    res.json(logs);
  } catch (error) {
    console.error('❌ Error exporting logs:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error', 
      error: error.message 
    });
  }
});

// ============================================
// GET LOG TYPES
// ============================================
router.get('/types/list', auth, isAdmin, async (req, res) => {
  try {
    console.log('📡 GET /api/admin/logs/types/list called');
    const types = await SystemLog.distinct('type');
    res.json({
      success: true,
      data: types
    });
  } catch (error) {
    console.error('❌ Error fetching log types:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error', 
      error: error.message 
    });
  }
});

module.exports = router;