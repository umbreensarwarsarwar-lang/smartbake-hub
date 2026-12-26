// backend/scripts/seedOrders.js
const mongoose = require('mongoose');
const Order = require('../models/Order');
const User = require('../models/User');
require('dotenv').config();

const seedOrders = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/smartbake');

    // Find staff user
    const staff = await User.findOne({ email: 'staff@smartbake.com' });
    
    if (!staff) {
      console.log('❌ Staff user not found. Please create staff account first.');
      console.log('Run: node scripts/createStaff.js');
      process.exit(1);
    }

    console.log(`👤 Staff user found: ${staff.name} (${staff._id})`);

    // Check if orders already exist
    const existingOrders = await Order.countDocuments();
    if (existingOrders > 0) {
      console.log(`✅ ${existingOrders} orders already exist in database.`);
      console.log('To reseed, run: db.orders.deleteMany({}) in MongoDB shell first.');
      process.exit(0);
    }

    // ✅ FIXED: Use correct field names that match Order model
    const ordersData = [
      {
        orderId: 'ORD-001',
        customer: staff._id,
        customerName: 'Ahmed Khan',
        customerEmail: 'ahmed@email.com',
        customerPhone: '+92 300 1234567',
        userId: staff._id,
        items: [
          { 
            name: 'Chocolate Truffle Cake', 
            quantity: 1, 
            price: 2450, 
            image: '/images/cakes/birthday-chocolate.jpg',
            isCustom: false,
            customDetails: ''
          }
        ],
        subtotal: 2450,
        tax: 122,
        deliveryFee: 150,
        discount: 0,
        couponCode: '',
        total: 2722,
        status: 'Pending',
        deliveryAddress: {
          street: 'House 12, Street 5',
          city: 'Lahore',
          state: 'Punjab',
          zipCode: '54000',
          country: 'Pakistan'
        },
        deliveryInstructions: 'Call before delivery',
        paymentMethod: 'cashOnDelivery',
        paymentStatus: 'pending',
        notes: '',
        isCustomOrder: false,
        customDetails: '',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        orderId: 'ORD-002',
        customer: staff._id,
        customerName: 'Fatima Ali',
        customerEmail: 'fatima@email.com',
        customerPhone: '+92 300 2345678',
        userId: staff._id,
        items: [
          { 
            name: 'Red Velvet Cake', 
            quantity: 2, 
            price: 2200, 
            image: '/images/cakes/anniversary-velvet.jpg',
            isCustom: false,
            customDetails: ''
          }
        ],
        subtotal: 4400,
        tax: 220,
        deliveryFee: 150,
        discount: 0,
        couponCode: '',
        total: 4770,
        status: 'Preparing',
        deliveryAddress: {
          street: 'House 45, Sector B',
          city: 'Karachi',
          state: 'Sindh',
          zipCode: '74000',
          country: 'Pakistan'
        },
        deliveryInstructions: 'Leave at security gate',
        paymentMethod: 'cashOnDelivery',
        paymentStatus: 'pending',
        notes: '',
        isCustomOrder: false,
        customDetails: '',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        orderId: 'ORD-003',
        customer: staff._id,
        customerName: 'Usman Raza',
        customerEmail: 'usman@email.com',
        customerPhone: '+92 300 3456789',
        userId: staff._id,
        items: [
          { 
            name: 'Vanilla Dream Cake', 
            quantity: 1, 
            price: 1800, 
            image: '/images/cakes/birthday-vanilla.jpg',
            isCustom: false,
            customDetails: ''
          }
        ],
        subtotal: 1800,
        tax: 90,
        deliveryFee: 150,
        discount: 0,
        couponCode: '',
        total: 2040,
        status: 'Delivered',
        deliveryAddress: {
          street: 'Plot 78, Phase 3',
          city: 'Islamabad',
          state: 'Islamabad',
          zipCode: '44000',
          country: 'Pakistan'
        },
        deliveryInstructions: '',
        paymentMethod: 'cashOnDelivery',
        paymentStatus: 'paid',
        notes: 'Customer was happy with the cake',
        isCustomOrder: false,
        customDetails: '',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        orderId: 'ORD-004',
        customer: staff._id,
        customerName: 'Sana Malik',
        customerEmail: 'sana@email.com',
        customerPhone: '+92 300 4567890',
        userId: staff._id,
        items: [
          { 
            name: 'Strawberry Cake', 
            quantity: 1, 
            price: 2100, 
            image: '/images/cakes/birthday-strawberry.jpg',
            isCustom: false,
            customDetails: ''
          },
          { 
            name: 'Cupcakes', 
            quantity: 3, 
            price: 350, 
            image: '/images/cakes/chocolate-cupcake.jpg',
            isCustom: false,
            customDetails: ''
          }
        ],
        subtotal: 3150,
        tax: 157,
        deliveryFee: 150,
        discount: 0,
        couponCode: '',
        total: 3457,
        status: 'Processing',
        deliveryAddress: {
          street: 'House 20, Model Town',
          city: 'Lahore',
          state: 'Punjab',
          zipCode: '54000',
          country: 'Pakistan'
        },
        deliveryInstructions: 'Ring the bell twice',
        paymentMethod: 'card',
        paymentStatus: 'paid',
        notes: 'Customer requested extra frosting',
        isCustomOrder: false,
        customDetails: '',
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ];

    const orders = await Order.insertMany(ordersData);
    console.log(`✅ ${orders.length} orders seeded successfully!`);
    console.log('📦 Orders created:');
    orders.forEach(order => {
      console.log(`   - ${order.orderId}: ${order.customerName} - ${order.status} (Rs. ${order.total})`);
    });

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding orders:', error);
    process.exit(1);
  }
};

seedOrders();