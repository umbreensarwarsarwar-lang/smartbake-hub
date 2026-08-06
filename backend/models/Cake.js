const mongoose = require('mongoose');

const CakeSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  description: {
    type: String,
    default: ''
  },
  category: {
    type: String,
    enum: ['birthday', 'wedding', 'anniversary', 'custom'],
    default: 'custom'
  },
  basePrice: {
    type: Number,
    required: true
  },
  flavors: [{
    type: String
  }],
  sizes: [{
    name: { type: String, enum: ['1lb', '2lb', '3lb'] },
    price: Number
  }],
  toppings: [{
    name: String,
    price: Number
  }],
  rating: {
    type: Number,
    default: 0
  },
  image: {
    type: String,
    default: '/images/cakes/default.jpg'
  },
  isEggless: {
    type: Boolean,
    default: false
  },
  isActive: {
    type: Boolean,
    default: true
  },
  popularity: {
    type: Number,
    default: 0
  },
  tags: [{
    type: String
  }],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Cake', CakeSchema);