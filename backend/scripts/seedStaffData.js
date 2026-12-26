// backend/scripts/seedStaffData.js
const mongoose = require('mongoose');
const Order = require('../models/Order');
const Product = require('../models/Product');
const Inventory = require('../models/Inventory');
const Review = require('../models/Review');
require('dotenv').config();

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/smartbake');

    // Clear existing data
    await Order.deleteMany({});
    await Product.deleteMany({});
    await Inventory.deleteMany({});
    await Review.deleteMany({});

    // Products
    await Product.insertMany([
      { name: 'Chocolate Truffle Cake', price: 2450, category: 'Cakes', stock: 10 },
      { name: 'Red Velvet Cake', price: 2200, category: 'Cakes', stock: 8 },
      { name: 'Vanilla Dream Cake', price: 1800, category: 'Cakes', stock: 12 },
      { name: 'Strawberry Cake', price: 2100, category: 'Cakes', stock: 5 }
    ]);

    // Inventory
    await Inventory.insertMany([
      { name: 'Dark Chocolate', category: 'Ingredients', quantity: 45, threshold: 10, unit: 'kg' },
      { name: 'Vanilla Essence', category: 'Flavors', quantity: 30, threshold: 10, unit: 'ml' },
      { name: 'Strawberry Essence', category: 'Flavors', quantity: 5, threshold: 10, unit: 'ml' },
      { name: 'Almond Flour', category: 'Flour', quantity: 6, threshold: 10, unit: 'kg' },
      { name: 'Butter', category: 'Dairy', quantity: 20, threshold: 10, unit: 'kg' },
      { name: 'Cream Cheese', category: 'Dairy', quantity: 3, threshold: 5, unit: 'kg' }
    ]);

    // Orders
    await Order.insertMany([
      {
        orderId: 'ORD-001',
        customer: 'Ahmed Khan',
        items: [{ name: 'Chocolate Truffle Cake', quantity: 1, price: 2450 }],
        total: 2450,
        status: 'Pending',
        createdAt: new Date()
      },
      {
        orderId: 'ORD-002',
        customer: 'Fatima Ali',
        items: [{ name: 'Red Velvet Cake', quantity: 2, price: 2200 }],
        total: 4400,
        status: 'Preparing',
        createdAt: new Date()
      },
      {
        orderId: 'ORD-003',
        customer: 'Usman Raza',
        items: [{ name: 'Vanilla Dream Cake', quantity: 1, price: 1800 }],
        total: 1800,
        status: 'Delivered',
        createdAt: new Date()
      },
      {
        orderId: 'ORD-004',
        customer: 'Sana Malik',
        items: [{ name: 'Strawberry Cake', quantity: 1, price: 2100 }],
        total: 2100,
        status: 'Processing',
        createdAt: new Date()
      }
    ]);

    // Reviews
    await Review.insertMany([
      {
        name: 'Ayesha Khan',
        comment: 'Amazing cake! Will order again.',
        rating: 5,
        replied: false,
        createdAt: new Date()
      },
      {
        name: 'Bilal Ahmed',
        comment: 'Delivery was late but cake was good.',
        rating: 4,
        replied: false,
        createdAt: new Date()
      },
      {
        name: 'Hira Noor',
        comment: 'Best red velvet I\'ve ever had!',
        rating: 5,
        replied: true,
        reply: 'Thank you so much! ❤️',
        createdAt: new Date()
      }
    ]);

    console.log('✅ Seed data added successfully!');
    console.log('📦 Orders: 4');
    console.log('📦 Products: 4');
    console.log('📋 Inventory: 6');
    console.log('⭐ Reviews: 3');

    process.exit();
  } catch (error) {
    console.error('❌ Error seeding data:', error);
    process.exit(1);
  }
};

seedData();