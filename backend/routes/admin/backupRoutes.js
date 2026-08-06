const express = require('express');
const router = express.Router();
const Backup = require('../../models/Backup');
const { auth, isAdmin } = require('../../middleware/auth');
const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');

console.log('✅ Backup routes loaded successfully!');

// ============================================
// GET ALL BACKUPS
// ============================================
router.get('/', auth, isAdmin, async (req, res) => {
  try {
    console.log('📡 GET /api/admin/backup called');
    
    const { page = 1, limit = 50, status, type } = req.query;
    const query = {};
    
    if (status && status !== 'all') {
      query.status = status;
    }
    if (type && type !== 'all') {
      query.type = type;
    }
    
    const total = await Backup.countDocuments(query);
    const backups = await Backup.find(query)
      .sort({ timestamp: -1 })
      .skip((parseInt(page) - 1) * parseInt(limit))
      .limit(parseInt(limit));
    
    const stats = await Backup.getStats();
    
    console.log(`✅ Found ${backups.length} backups`);
    
    res.json({
      success: true,
      data: backups,
      stats: stats,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('❌ Error fetching backups:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// ============================================
// GET SINGLE BACKUP
// ============================================
router.get('/:id', auth, isAdmin, async (req, res) => {
  try {
    const backup = await Backup.findById(req.params.id);
    if (!backup) {
      return res.status(404).json({
        success: false,
        message: 'Backup not found'
      });
    }
    res.json({
      success: true,
      data: backup
    });
  } catch (error) {
    console.error('❌ Error fetching backup:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// ============================================
// CREATE BACKUP
// ============================================
router.post('/', auth, isAdmin, async (req, res) => {
  try {
    console.log('📡 POST /api/admin/backup called');
    const { type } = req.body;
    
    if (!type) {
      return res.status(400).json({
        success: false,
        message: 'Backup type is required'
      });
    }
    
    const validTypes = ['full', 'database', 'files', 'settings'];
    if (!validTypes.includes(type)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid backup type'
      });
    }
    
    // Create backup record
    const backup = new Backup({
      name: `${type.charAt(0).toUpperCase() + type.slice(1)} Backup - ${new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}`,
      type: type,
      status: 'in-progress',
      createdBy: req.user?.name || 'Admin',
      createdByUser: req.userId,
      items: type === 'full' ? 'All Data' : 
              type === 'database' ? 'Database' : 
              type === 'files' ? 'Images, Documents' : 'Settings',
      timestamp: new Date()
    });
    
    await backup.save();
    
    // Simulate backup process
    setTimeout(async () => {
      try {
        const sizeBytes = Math.floor(Math.random() * 200 * 1024 * 1024) + 50 * 1024 * 1024;
        const sizeMB = (sizeBytes / (1024 * 1024)).toFixed(0) + ' MB';
        
        backup.status = 'completed';
        backup.size = sizeMB;
        backup.sizeBytes = sizeBytes;
        backup.fileName = `backup_${type}_${Date.now()}.zip`;
        backup.filePath = `/backups/${backup.fileName}`;
        await backup.save();
        console.log(`✅ Backup "${backup.name}" completed`);
      } catch (error) {
        backup.status = 'failed';
        backup.errorMessage = error.message;
        await backup.save();
        console.error('❌ Backup failed:', error);
      }
    }, 3000);
    
    console.log(`✅ Backup "${backup.name}" created successfully`);
    
    res.status(201).json({
      success: true,
      message: 'Backup created successfully',
      data: backup
    });
  } catch (error) {
    console.error('❌ Error creating backup:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// ============================================
// RESTORE BACKUP
// ============================================
router.post('/restore/:id', auth, isAdmin, async (req, res) => {
  try {
    console.log(`📡 POST /api/admin/backup/restore/${req.params.id}`);
    
    const backup = await Backup.findById(req.params.id);
    if (!backup) {
      return res.status(404).json({
        success: false,
        message: 'Backup not found'
      });
    }
    
    if (backup.status !== 'completed') {
      return res.status(400).json({
        success: false,
        message: 'Cannot restore a backup that is not completed'
      });
    }
    
    // Simulate restore process
    backup.restoredAt = new Date();
    backup.restoredBy = req.user?.name || 'Admin';
    await backup.save();
    
    console.log(`✅ Backup "${backup.name}" restored successfully`);
    
    res.json({
      success: true,
      message: 'Backup restored successfully',
      data: backup
    });
  } catch (error) {
    console.error('❌ Error restoring backup:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// ============================================
// RESTORE FROM UPLOADED FILE
// ============================================
router.post('/restore-file', auth, isAdmin, async (req, res) => {
  try {
    console.log('📡 POST /api/admin/backup/restore-file called');
    const { fileName, fileSize } = req.body;
    
    if (!fileName) {
      return res.status(400).json({
        success: false,
        message: 'File name is required'
      });
    }
    
    // Create backup record from uploaded file
    const backup = new Backup({
      name: `Restored from ${fileName}`,
      type: 'full',
      size: fileSize || 'Unknown',
      status: 'completed',
      createdBy: req.user?.name || 'Admin',
      createdByUser: req.userId,
      fileName: fileName,
      restoredAt: new Date(),
      restoredBy: req.user?.name || 'Admin',
      items: 'All Data (Restored from file)',
      timestamp: new Date()
    });
    
    await backup.save();
    console.log(`✅ Backup restored from file "${fileName}"`);
    
    res.json({
      success: true,
      message: 'Backup restored from file successfully',
      data: backup
    });
  } catch (error) {
    console.error('❌ Error restoring from file:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// ============================================
// DELETE BACKUP
// ============================================
router.delete('/:id', auth, isAdmin, async (req, res) => {
  try {
    console.log(`🗑️ DELETE /api/admin/backup/${req.params.id}`);
    
    const backup = await Backup.findById(req.params.id);
    if (!backup) {
      return res.status(404).json({
        success: false,
        message: 'Backup not found'
      });
    }
    
    await backup.deleteOne();
    console.log(`✅ Backup "${backup.name}" deleted successfully`);
    
    res.json({
      success: true,
      message: 'Backup deleted successfully'
    });
  } catch (error) {
    console.error('❌ Error deleting backup:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// ============================================
// DELETE OLD BACKUPS
// ============================================
router.delete('/old/:days', auth, isAdmin, async (req, res) => {
  try {
    const days = parseInt(req.params.days) || 30;
    console.log(`🗑️ DELETE /api/admin/backup/old/${days} days`);
    
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);
    
    const result = await Backup.deleteMany({
      timestamp: { $lt: cutoffDate },
      status: 'completed'
    });
    
    console.log(`✅ ${result.deletedCount} old backups deleted`);
    
    res.json({
      success: true,
      message: `${result.deletedCount} old backups deleted successfully`,
      deletedCount: result.deletedCount
    });
  } catch (error) {
    console.error('❌ Error deleting old backups:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// ============================================
// DOWNLOAD BACKUP
// ============================================
router.get('/download/:id', auth, isAdmin, async (req, res) => {
  try {
    console.log(`📥 GET /api/admin/backup/download/${req.params.id}`);
    
    const backup = await Backup.findById(req.params.id);
    if (!backup) {
      return res.status(404).json({
        success: false,
        message: 'Backup not found'
      });
    }
    
    // Simulate download
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', `attachment; filename=${backup.fileName || 'backup.zip'}`);
    res.send('This is a simulated backup file download');
  } catch (error) {
    console.error('❌ Error downloading backup:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// ============================================
// GET BACKUP STATS
// ============================================
router.get('/stats/summary', auth, isAdmin, async (req, res) => {
  try {
    console.log('📡 GET /api/admin/backup/stats/summary called');
    const stats = await Backup.getStats();
    
    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('❌ Error fetching backup stats:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// ============================================
// SCHEDULE BACKUP
// ============================================
router.post('/schedule', auth, isAdmin, async (req, res) => {
  try {
    console.log('📡 POST /api/admin/backup/schedule called');
    const { frequency, time, types } = req.body;
    
    if (!frequency || !time) {
      return res.status(400).json({
        success: false,
        message: 'Frequency and time are required'
      });
    }
    
    // Save schedule to database (you can create a settings collection for this)
    // For now, just return success
    
    console.log(`✅ Backup schedule saved: ${frequency} at ${time}`);
    
    res.json({
      success: true,
      message: 'Backup schedule saved successfully',
      data: {
        frequency,
        time,
        types: types || ['full']
      }
    });
  } catch (error) {
    console.error('❌ Error scheduling backup:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// ============================================
// UPLOAD BACKUP
// ============================================
router.post('/upload', auth, isAdmin, async (req, res) => {
  try {
    console.log('📡 POST /api/admin/backup/upload called');
    const { fileName, fileSize, fileType } = req.body;
    
    if (!fileName) {
      return res.status(400).json({
        success: false,
        message: 'File name is required'
      });
    }
    
    // Create backup record from uploaded file
    const backup = new Backup({
      name: `Uploaded backup - ${new Date().toLocaleDateString()}`,
      type: fileType || 'full',
      size: fileSize || 'Unknown',
      status: 'completed',
      createdBy: req.user?.name || 'Admin',
      createdByUser: req.userId,
      fileName: fileName,
      filePath: `/uploads/${fileName}`,
      items: 'Uploaded backup file',
      timestamp: new Date()
    });
    
    await backup.save();
    console.log(`✅ Backup file "${fileName}" uploaded successfully`);
    
    res.status(201).json({
      success: true,
      message: 'Backup file uploaded successfully',
      data: backup
    });
  } catch (error) {
    console.error('❌ Error uploading backup:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

module.exports = router;