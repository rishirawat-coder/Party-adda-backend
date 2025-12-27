const mongoose = require('mongoose');
const dotenv = require('dotenv');
const SuperAdmin = require('../models/SuperAdmin');
const connectDB = require('../config/database');

// Load env vars
dotenv.config();

// Connect to database
connectDB();

const createSuperAdmin = async () => {
    try {
        // Check if super admin already exists
        const existingAdmin = await SuperAdmin.findOne({ email: 'admin@partyadda.com' });

        if (existingAdmin) {
            console.log('❌ Super Admin already exists!');
            process.exit(1);
        }

        // Create super admin
        const superAdmin = await SuperAdmin.create({
            name: 'Super Admin',
            email: 'admin@partyadda.com',
            password: 'admin123', // Will be hashed automatically
            role: 'superadmin',
            isActive: true
        });

        console.log('✅ Super Admin created successfully!');
        console.log('\n📧 Email: admin@partyadda.com');
        console.log('🔐 Password: admin123');
        console.log('\n⚠️  Please change the password after first login!\n');

        process.exit(0);
    } catch (error) {
        console.error('❌ Error creating Super Admin:', error.message);
        process.exit(1);
    }
};

// Run seeder
createSuperAdmin();
