const express = require('express');
const router = express.Router();
const Occasion = require('../../models/Occasion');
const { auth, isAdmin } = require('../../middleware/auth');

console.log('✅ Occasion routes loaded successfully!');

// ===== GET ALL OCCASIONS =====
router.get('/', auth, isAdmin, async (req, res) => {
  console.log('📡 GET /api/admin/occasions called');
  try {
    let occasions = await Occasion.find().sort({ name: 1 });
    
    if (occasions.length === 0) {
      console.log('📦 No occasions found, seeding default data...');
      const defaultOccasions = [
        { 
          name: 'Birthday', 
          icon: '🎂', 
          items: 32, 
          color: '#ff6b6b', 
          bgColor: '#fff0f0', 
          description: 'Make birthdays extra special with our delightful cakes and treats.', 
          path: '/birthday-cakes', 
          completed: true 
        },
        { 
          name: 'Wedding', 
          icon: '💒', 
          items: 28, 
          color: '#d81b60', 
          bgColor: '#fce4ec', 
          description: 'Elegant wedding cakes and desserts for your special day.', 
          path: '/wedding-cakes', 
          completed: true 
        },
        { 
          name: 'Anniversary', 
          icon: '💕', 
          items: 18, 
          color: '#e91e63', 
          bgColor: '#fce4ec', 
          description: 'Celebrate love with our romantic anniversary treats.', 
          path: '/anniversary-cakes', 
          completed: true 
        },
        { 
          name: 'Graduation', 
          icon: '🎓', 
          items: 15, 
          color: '#1a1a2e', 
          bgColor: '#e8eaf6', 
          description: 'Celebrate achievements with our special graduation cakes.', 
          path: '/graduation-cakes', 
          completed: true 
        },
        { 
          name: 'Party', 
          icon: '🎉', 
          items: 25, 
          color: '#9C27B0', 
          bgColor: '#f3e5f5', 
          description: 'Make your party unforgettable with our colorful and fun party cakes!', 
          path: '/party-cakes', 
          completed: true 
        }
      ];
      
      await Occasion.insertMany(defaultOccasions);
      occasions = await Occasion.find().sort({ name: 1 });
      console.log('✅ Seeded', occasions.length, 'occasions successfully!');
    }
    
    res.json(occasions);
  } catch (error) {
    console.error('❌ Error in GET occasions:', error);
    res.status(500).json({ 
      message: 'Server error', 
      error: error.message 
    });
  }
});

// ===== CREATE OCCASION =====
router.post('/', auth, isAdmin, async (req, res) => {
  console.log('📡 POST /api/admin/occasions called');
  try {
    const { name, icon, items, color, bgColor, description, path, completed } = req.body;
    
    // Check if occasion already exists
    const existing = await Occasion.findOne({ name });
    if (existing) {
      return res.status(400).json({ message: 'Occasion already exists' });
    }
    
    const newOccasion = new Occasion({
      name,
      icon: icon || '🎂',
      items: items || 0,
      color: color || '#d81b60',
      bgColor: bgColor || '#fce4ec',
      description: description || '',
      path: path || `/${name.toLowerCase().replace(/ /g, '-')}-cakes`,
      completed: completed !== undefined ? completed : true
    });
    
    await newOccasion.save();
    console.log('✅ Created new occasion:', name);
    res.status(201).json(newOccasion);
  } catch (error) {
    console.error('❌ Error creating occasion:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ===== UPDATE OCCASION =====
router.put('/:id', auth, isAdmin, async (req, res) => {
  console.log('📡 PUT /api/admin/occasions called');
  try {
    const { name, icon, items, color, bgColor, description, path, completed } = req.body;
    
    const occasion = await Occasion.findById(req.params.id);
    if (!occasion) {
      return res.status(404).json({ message: 'Occasion not found' });
    }
    
    occasion.name = name || occasion.name;
    occasion.icon = icon || occasion.icon;
    occasion.items = items !== undefined ? items : occasion.items;
    occasion.color = color || occasion.color;
    occasion.bgColor = bgColor || occasion.bgColor;
    occasion.description = description || occasion.description;
    occasion.path = path || occasion.path;
    occasion.completed = completed !== undefined ? completed : occasion.completed;
    
    await occasion.save();
    console.log('✅ Updated occasion:', name);
    res.json(occasion);
  } catch (error) {
    console.error('❌ Error updating occasion:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ===== DELETE OCCASION =====
router.delete('/:id', auth, isAdmin, async (req, res) => {
  console.log('📡 DELETE /api/admin/occasions called');
  try {
    const occasion = await Occasion.findById(req.params.id);
    if (!occasion) {
      return res.status(404).json({ message: 'Occasion not found' });
    }
    
    await occasion.deleteOne();
    console.log('✅ Deleted occasion:', occasion.name);
    res.json({ message: 'Occasion deleted successfully' });
  } catch (error) {
    console.error('❌ Error deleting occasion:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;