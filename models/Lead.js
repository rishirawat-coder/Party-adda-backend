const mongoose = require('mongoose');

const leadSchema = new mongoose.Schema({
    // Customer Information
    customerName: {
        type: String,
        required: [true, 'Please provide customer name'],
        trim: true
    },
    email: {
        type: String,
        required: [true, 'Please provide email'],
        lowercase: true,
        trim: true
    },
    phone: {
        type: String,
        required: [true, 'Please provide phone number']
    },

    // Event Details
    eventType: {
        type: String,
        enum: ['wedding', 'birthday', 'corporate', 'anniversary', 'other'],
        required: true
    },
    eventDate: {
        type: Date,
        required: true
    },
    guestCount: {
        type: Number,
        required: true
    },
    budget: {
        min: Number,
        max: Number,
        currency: { type: String, default: 'INR' }
    },
    location: {
        city: String,
        state: String,
        pincode: String
    },




    // Requirements
    serviceRequired: {
        type: String,
        enum: ['catering', 'decoration', 'photography', 'venue', 'dj', 'multiple'],
        required: true
    },
    message: String,

    // Status
    status: {
        type: String,
        enum: ['new', 'contacted', 'qualified', 'converted', 'lost'],
        default: 'new'
    },

    // Assignment
    assignedTo: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Vendor'
    },
    assignedAt: Date,

    // Follow-up
    lastContactedAt: Date,
    nextFollowUp: Date,
    notes: [{
        text: String,
        addedBy: {
            type: mongoose.Schema.Types.ObjectId,
            refPath: 'notes.addedByModel'
        },
        addedByModel: {
            type: String,
            enum: ['SuperAdmin', 'Vendor']
        },
        createdAt: {
            type: Date,
            default: Date.now
        }
    }],

    // Source
    source: {
        type: String,
        enum: ['website', 'referral', 'social-media', 'advertisement', 'other'],
        default: 'website'
    }

}, {
    timestamps: true
});

module.exports = mongoose.model('Lead', leadSchema);
