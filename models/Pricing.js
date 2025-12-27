const mongoose = require('mongoose');

const pricingSchema = new mongoose.Schema({
    vendor: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Vendor',
        required: true
    },
    service: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Service',
        required: true
    },
    planName: {
        type: String,
        required: [true, 'Please provide plan name'],
        trim: true
    },
    planType: {
        type: String,
        enum: ['basic', 'standard', 'premium', 'custom'],
        default: 'basic'
    },
    price: {
        type: Number,
        required: [true, 'Please provide price']
    },
    currency: {
        type: String,
        default: 'INR'
    },
    duration: {
        value: Number,
        unit: {
            type: String,
            enum: ['hour', 'day', 'event', 'person'],
            default: 'event'
        }
    },
    maxGuests: {
        type: Number
    },
    includedFeatures: [String],
    excludedFeatures: [String],
    additionalCharges: [{
        name: String,
        amount: Number,
        description: String
    }],
    discounts: [{
        name: String,
        percentage: Number,
        validFrom: Date,
        validTo: Date
    }],
    termsAndConditions: [String],
    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Pricing', pricingSchema);
