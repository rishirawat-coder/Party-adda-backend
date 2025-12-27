const mongoose = require('mongoose');

const conversationSchema = new mongoose.Schema({
    vendor: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Vendor',
        required: true
    },
    lead: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Lead'
    },
    createdBy: {
        id: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            refPath: 'createdBy.model'
        },
        model: {
            type: String,
            enum: ['Vendor', 'SuperAdmin'],
            required: true
        }
    },
    lastMessageText: String,
    lastMessageAt: Date
}, {
    timestamps: true
});

module.exports = mongoose.model('Conversation', conversationSchema);

