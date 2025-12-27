const mongoose = require('mongoose');
const Lead = require('../models/Lead');

const createLead = async (req, res) => {
    try {
        const {
            customerName,
            email,
            phone,
            eventType,
            eventDate,
            guestCount,
            budget,
            location,
            serviceRequired,
            message,
            source
        } = req.body;

        const lead = await Lead.create({
            customerName,
            email,
            phone,
            eventType,
            eventDate,
            guestCount,
            budget,
            location,
            serviceRequired,
            message,
            source
        });

        return res.status(201).json({
            success: true,
            message: 'Lead created successfully',
            data: lead
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const getVendorLeads = async (req, res) => {
    try {
        const { status, page = 1, limit = 10 } = req.query;
        const filter = { assignedTo: req.user.id };
        if (status) filter.status = status;

        const leads = await Lead.find(filter)
            .sort({ createdAt: -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit);

        const count = await Lead.countDocuments(filter);

        return res.status(200).json({
            success: true,
            data: leads,
            totalPages: Math.ceil(count / limit),
            currentPage: page,
            total: count
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const getVendorLeadById = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ success: false, message: 'Invalid lead id' });
        }

        const lead = await Lead.findOne({ _id: req.params.id, assignedTo: req.user.id });
        if (!lead) {
            return res.status(404).json({ success: false, message: 'Lead not found' });
        }

        return res.status(200).json({ success: true, data: lead });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const updateVendorLeadStatus = async (req, res) => {
    try {
        const { status } = req.body;
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ success: false, message: 'Invalid lead id' });
        }
        if (typeof status !== 'string' || !status.trim()) {
            return res.status(400).json({ success: false, message: 'Status is required' });
        }
        const normalizedStatus = status.trim();
        const allowedStatuses = ['new', 'contacted', 'qualified', 'converted', 'lost'];
        if (!allowedStatuses.includes(normalizedStatus)) {
            return res.status(400).json({ success: false, message: 'Invalid status' });
        }

        const lead = await Lead.findOne({ _id: req.params.id, assignedTo: req.user.id });
        if (!lead) {
            return res.status(404).json({ success: false, message: 'Lead not found' });
        }

        lead.status = normalizedStatus;
        lead.lastContactedAt = new Date();
        await lead.save();

        return res.status(200).json({
            success: true,
            message: 'Lead status updated',
            data: lead
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const addVendorLeadNote = async (req, res) => {
    try {
        const { text } = req.body;
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ success: false, message: 'Invalid lead id' });
        }
        if (typeof text !== 'string' || !text.trim()) {
            return res.status(400).json({ success: false, message: 'Text is required' });
        }

        const lead = await Lead.findOne({ _id: req.params.id, assignedTo: req.user.id });
        if (!lead) {
            return res.status(404).json({ success: false, message: 'Lead not found' });
        }

        lead.notes.push({
            text,
            addedBy: req.user.id,
            addedByModel: 'Vendor'
        });

        await lead.save();

        return res.status(200).json({
            success: true,
            message: 'Note added successfully',
            data: lead
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const updateVendorLeadFollowUp = async (req, res) => {
    try {
        const { nextFollowUp } = req.body;
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ success: false, message: 'Invalid lead id' });
        }
        if (!nextFollowUp) {
            return res.status(400).json({ success: false, message: 'Next follow-up is required' });
        }
        const followUpDate = new Date(nextFollowUp);
        if (Number.isNaN(followUpDate.getTime())) {
            return res.status(400).json({ success: false, message: 'Invalid next follow-up date' });
        }

        const lead = await Lead.findOne({ _id: req.params.id, assignedTo: req.user.id });
        if (!lead) {
            return res.status(404).json({ success: false, message: 'Lead not found' });
        }

        lead.nextFollowUp = followUpDate;
        await lead.save();

        return res.status(200).json({
            success: true,
            message: 'Follow-up updated',
            data: lead
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = {
    createLead,
    getVendorLeads,
    getVendorLeadById,
    updateVendorLeadStatus,
    addVendorLeadNote,
    updateVendorLeadFollowUp
};
