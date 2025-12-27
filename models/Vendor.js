const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const vendorSchema = new mongoose.Schema({
    // Basic Information
    businessName: {
        type: String,
        required: [true, 'Please provide business name'],
        trim: true
    },
    ownerName: {
        type: String,
        required: [true, 'Please provide owner name'],
        trim: true
    },
    
    email: {
        type: String,
        required: [true, 'Please provide email'],
        unique: true,
        lowercase: true,
        trim: true
    },
    password: {
        type: String,
        required: [true, 'Please provide password'],
        minlength: 6,
        select: false
    },
    phone: {
        type: String,
        required: [true, 'Please provide phone number']
    },

    // Profile Information
    profile: {
        businessType: {
            type: String,
            enum: ['catering', 'decoration', 'photography', 'venue', 'dj', 'other'],
            required: true
        },
        description: String,
        address: {
            street: String,
            city: String,
            state: String,
            pincode: String,
            country: { type: String, default: 'India' }
        },
        gstNumber: String,
        panNumber: String,
        logo: String,
        coverImage: String,
        gallery: [String]
    },

    // Status
    status: {
        type: String,
        enum: ['pending', 'approved', 'rejected'],
        default: 'pending'
    },
    isActive: {
        type: Boolean,
        default: true
    },

    // Verification
    emailVerified: {
        type: Boolean,
        default: false
    },
    emailVerificationToken: String,

    // Terms & Conditions
    termsAccepted: {
        type: Boolean,
        default: false
    },
    termsAcceptedAt: Date,

    role: {
        type: String,
        default: 'vendor',
        enum: ['vendor']
    },

    // Admin Actions
    approvedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'SuperAdmin'
    },
    approvedAt: Date,
    rejectedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'SuperAdmin'
    },
    rejectedAt: Date,
    rejectionReason: String,
    deactivatedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'SuperAdmin'
    },
    deactivatedAt: Date,
    deactivationReason: String

}, {
    timestamps: true
});

// Hash password before saving
vendorSchema.pre('save', async function (next) {
    if (!this.isModified('password')) {
        next();
    }
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
});

// Match password
vendorSchema.methods.matchPassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('Vendor', vendorSchema);
