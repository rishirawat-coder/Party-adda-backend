const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
    lead: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Lead',
        required: true
    },
    vendor: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Vendor',
        required: true
    },
    service: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Service'
    },
    pricing: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Pricing'
    },
    customer: {
        name: String,
        email: String,
        phone: String
    },
    event: {
        eventType: String,
        eventDate: Date,
        guestCount: Number,
        location: {
            city: String,
            state: String,
            pincode: String
        }
    },
    amount: {
        type: Number,
        required: true
    },
    currency: {
        type: String,
        default: 'INR'
    },
    status: {
        type: String,
        enum: ['pending', 'confirmed', 'cancelled', 'completed'],
        default: 'pending'
    },
    paymentStatus: {
        type: String,
        enum: ['pending', 'paid', 'failed', 'refunded'],
        default: 'pending'
    },
    payment: {
        method: {
            type: String,
            default: 'dummy'
        },
        reference: String,
        amountPaid: Number,
        paidAt: Date
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Booking', bookingSchema);

