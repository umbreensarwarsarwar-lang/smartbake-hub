const mongoose = require('mongoose');
require('dotenv').config();

const connectDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/smartbake', {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });
        console.log(`✅ MongoDB Connected Successfully!`);
        console.log(`📊 Database: ${conn.connection.name}`);
        console.log(`🔗 Host: ${conn.connection.host}`);
        return conn;
    } catch (error) {
        console.error('❌ MongoDB Connection Error:');
        console.error(`   📝 Error: ${error.message}`);
        process.exit(1);
    }
};

module.exports = connectDB;