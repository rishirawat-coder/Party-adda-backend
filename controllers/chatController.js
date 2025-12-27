const mongoose = require('mongoose');
const Conversation = require('../models/Conversation');
const Message = require('../models/Message');
const Lead = require('../models/Lead');
const Vendor = require('../models/Vendor');

const createConversation = async (req, res) => {
    try {
        const { vendorId, leadId } = req.body;

        const isVendor = req.user && req.user.role === 'vendor';
        const isSuperAdmin = req.user && req.user.role === 'superadmin';

        if (!isVendor && !isSuperAdmin) {
            return res.status(403).json({ success: false, message: 'Not authorized' });
        }

        const resolvedVendorId = isVendor ? req.user.id : vendorId;
        if (!mongoose.Types.ObjectId.isValid(resolvedVendorId)) {
            return res.status(400).json({ success: false, message: 'Invalid vendor id' });
        }
        if (leadId && !mongoose.Types.ObjectId.isValid(leadId)) {
            return res.status(400).json({ success: false, message: 'Invalid lead id' });
        }

        const vendor = await Vendor.findById(resolvedVendorId);
        if (!vendor) {
            return res.status(404).json({ success: false, message: 'Vendor not found' });
        }

        if (leadId) {
            const lead = await Lead.findById(leadId);
            if (!lead) {
                return res.status(404).json({ success: false, message: 'Lead not found' });
            }
        }

        const filter = leadId
            ? { vendor: resolvedVendorId, lead: leadId }
            : { vendor: resolvedVendorId, lead: { $exists: false } };

        let conversation = await Conversation.findOne(filter);
        if (!conversation) {
            conversation = await Conversation.create({
                vendor: resolvedVendorId,
                ...(leadId ? { lead: leadId } : {}),
                createdBy: {
                    id: req.user.id,
                    model: isVendor ? 'Vendor' : 'SuperAdmin'
                },
                lastMessageAt: new Date()
            });
        }

        return res.status(201).json({
            success: true,
            message: 'Conversation ready',
            data: conversation
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const getConversations = async (req, res) => {
    try {
        const { vendorId, leadId, page = 1, limit = 20 } = req.query;

        const isVendor = req.user && req.user.role === 'vendor';
        const isSuperAdmin = req.user && req.user.role === 'superadmin';

        if (!isVendor && !isSuperAdmin) {
            return res.status(403).json({ success: false, message: 'Not authorized' });
        }

        const filter = {};
        if (isVendor) {
            filter.vendor = req.user.id;
        } else if (vendorId) {
            if (!mongoose.Types.ObjectId.isValid(vendorId)) {
                return res.status(400).json({ success: false, message: 'Invalid vendor id' });
            }
            filter.vendor = vendorId;
        }
        if (leadId) {
            if (!mongoose.Types.ObjectId.isValid(leadId)) {
                return res.status(400).json({ success: false, message: 'Invalid lead id' });
            }
            filter.lead = leadId;
        }

        const conversations = await Conversation.find(filter)
            .populate('vendor', 'businessName email phone')
            .populate('lead', 'customerName email phone status')
            .sort({ lastMessageAt: -1, updatedAt: -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit);

        const count = await Conversation.countDocuments(filter);

        return res.status(200).json({
            success: true,
            data: conversations,
            totalPages: Math.ceil(count / limit),
            currentPage: page,
            total: count
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const getMessages = async (req, res) => {
    try {
        const { page = 1, limit = 50 } = req.query;

        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ success: false, message: 'Invalid conversation id' });
        }

        const conversation = await Conversation.findById(req.params.id);
        if (!conversation) {
            return res.status(404).json({ success: false, message: 'Conversation not found' });
        }

        const isVendor = req.user && req.user.role === 'vendor';
        const isSuperAdmin = req.user && req.user.role === 'superadmin';
        if (isVendor && String(conversation.vendor) !== String(req.user.id)) {
            return res.status(403).json({ success: false, message: 'Not authorized' });
        }
        if (!isVendor && !isSuperAdmin) {
            return res.status(403).json({ success: false, message: 'Not authorized' });
        }

        const messages = await Message.find({ conversation: conversation._id })
            .sort({ createdAt: -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit);

        const count = await Message.countDocuments({ conversation: conversation._id });

        return res.status(200).json({
            success: true,
            data: messages.reverse(),
            totalPages: Math.ceil(count / limit),
            currentPage: page,
            total: count
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const sendMessage = async (req, res) => {
    try {
        const { text } = req.body;
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ success: false, message: 'Invalid conversation id' });
        }
        if (typeof text !== 'string' || !text.trim()) {
            return res.status(400).json({ success: false, message: 'Text is required' });
        }

        const conversation = await Conversation.findById(req.params.id);
        if (!conversation) {
            return res.status(404).json({ success: false, message: 'Conversation not found' });
        }

        const isVendor = req.user && req.user.role === 'vendor';
        const isSuperAdmin = req.user && req.user.role === 'superadmin';
        if (isVendor && String(conversation.vendor) !== String(req.user.id)) {
            return res.status(403).json({ success: false, message: 'Not authorized' });
        }
        if (!isVendor && !isSuperAdmin) {
            return res.status(403).json({ success: false, message: 'Not authorized' });
        }

        const message = await Message.create({
            conversation: conversation._id,
            sender: req.user.id,
            senderModel: isVendor ? 'Vendor' : 'SuperAdmin',
            text: text.trim()
        });

        conversation.lastMessageText = message.text;
        conversation.lastMessageAt = new Date();
        await conversation.save();

        return res.status(201).json({
            success: true,
            message: 'Message sent',
            data: message
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = {
    createConversation,
    getConversations,
    getMessages,
    sendMessage
};

