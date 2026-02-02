const mongoose = require('mongoose');
const User = require('../models/User');
require('dotenv').config();

const makeAdmin = async (email) => {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/boostgg');

        const user = await User.findOne({ email });

        if (!user) {
            console.log('❌ User not found with this email.');
            process.exit(1);
        }

        user.role = 'admin';
        await user.save({ validateBeforeSave: false });

        console.log(`✅ Success! ${email} is now an ADMIN.`);
        process.exit(0);
    } catch (err) {
        console.error('❌ Error:', err.message);
        process.exit(1);
    }
};

// Get email from command line
const email = process.argv[2];

if (!email) {
    console.log('⚠️ Please provide an email address.');
    console.log('Usage: node scripts/makeAdmin.js user@example.com');
    process.exit(1);
}

makeAdmin(email);
