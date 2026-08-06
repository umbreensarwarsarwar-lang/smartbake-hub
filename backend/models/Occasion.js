// backend/models/Occasion.js
const mongoose = require('mongoose');

const occasionSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true
  },
  icon: {
    type: String,
    default: '🎂'
  },
  items: {
    type: Number,
    default: 0
  },
  color: {
    type: String,
    default: '#d81b60'
  },
  bgColor: {
    type: String,
    default: '#fce4ec'
  },
  description: {
    type: String,
    default: ''
  },
  path: {
    type: String,
    required: true
  },
  completed: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Occasion', occasionSchema);