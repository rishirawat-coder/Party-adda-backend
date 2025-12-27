const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema({
    vendor: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Vendor',
        required: true
    },
    serviceName: {
        type: String,
        required: [true, 'Please provide service name'],
        trim: true
    },
    category: {
        type: String,
        enum: ['catering', 'decoration', 'photography', 'venue', 'dj', 'other'],
        required: true
    },
    description: {
        type: String,
        required: [true, 'Please provide service description']
    },
    images: [String],
    features: [String],
    availability: {
        type: Boolean,
        default: true
    },
    minBookingDays: {
        type: Number,
        default: 1
    },
    cancellationPolicy: {
        type: String,
        default: 'Cancellation allowed up to 7 days before event'
    },
    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Service', serviceSchema);
