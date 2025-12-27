const Lead = require('../models/Lead');
const mongoose = require('mongoose');

// @desc    Get all leads
// @route   GET /api/superadmin/leads
// @access  Private (Super Admin)
const getAllLeads = async (req, res) => {
    try {
        const { status, serviceRequired, startDate, endDate, search, page = 1, limit = 10 } = req.query;

        // Build filter
        const filter = {};
        if (status) filter.status = status;
        if (serviceRequired) filter.serviceRequired = serviceRequired;
        if (startDate || endDate) {
            filter.createdAt = {};
            if (startDate) filter.createdAt.$gte = new Date(startDate);
            if (endDate) filter.createdAt.$lte = new Date(endDate);
        }
        if (search) {
            filter.$or = [
                { customerName: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } },
                { phone: { $regex: search, $options: 'i' } }
            ];
        }

        const leads = await Lead.find(filter)
            .populate('assignedTo', 'businessName email phone')
            .sort({ createdAt: -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit);

        const count = await Lead.countDocuments(filter);

        res.status(200).json({
            success: true,
            data: leads,
            totalPages: Math.ceil(count / limit),
            currentPage: page,
            total: count
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Get single lead details
// @route   GET /api/superadmin/leads/:id
// @access  Private (Super Admin)
const getLeadById = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid lead id'
            });
        }

        const lead = await Lead.findById(req.params.id)
            .populate('assignedTo', 'businessName email phone')
            .populate('notes.addedBy', 'name businessName');

        if (!lead) {
            return res.status(404).json({
                success: false,
                message: 'Lead not found'
            });
        }

        res.status(200).json({
            success: true,
            data: lead
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Assign lead to vendor
// @route   PUT /api/superadmin/leads/:id/assign
// @access  Private (Super Admin)
const assignLead = async (req, res) => {
    try {
        const { vendorId } = req.body;
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid lead id'
            });
        }
        if (!mongoose.Types.ObjectId.isValid(vendorId)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid vendor id'
            });
        }

        const lead = await Lead.findById(req.params.id);

        if (!lead) {
            return res.status(404).json({
                success: false,
                message: 'Lead not found'
            });
        }

        lead.assignedTo = vendorId;
        lead.assignedAt = new Date();
        await lead.save();

        res.status(200).json({
            success: true,
            message: 'Lead assigned successfully',
            data: lead
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Update lead status
// @route   PUT /api/superadmin/leads/:id/status
// @access  Private (Super Admin)
const updateLeadStatus = async (req, res) => {
    try {
        const { status } = req.body;
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid lead id'
            });
        }
        if (typeof status !== 'string' || !status.trim()) {
            return res.status(400).json({
                success: false,
                message: 'Status is required'
            });
        }

        const lead = await Lead.findById(req.params.id);

        if (!lead) {
            return res.status(404).json({
                success: false,
                message: 'Lead not found'
            });
        }

        lead.status = status;
        await lead.save();

        res.status(200).json({
            success: true,
            message: 'Lead status updated',
            data: lead
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Add note to lead
// @route   POST /api/superadmin/leads/:id/notes
// @access  Private (Super Admin)
const addLeadNote = async (req, res) => {
    try {
        const { text } = req.body;
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid lead id'
            });
        }
        if (typeof text !== 'string' || !text.trim()) {
            return res.status(400).json({
                success: false,
                message: 'Text is required'
            });
        }

        const lead = await Lead.findById(req.params.id);

        if (!lead) {
            return res.status(404).json({
                success: false,
                message: 'Lead not found'
            });
        }

        lead.notes.push({
            text,
            addedBy: req.user.id,
            addedByModel: 'SuperAdmin'
        });

        await lead.save();

        res.status(200).json({
            success: true,
            message: 'Note added successfully',
            data: lead
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Get lead statistics
// @route   GET /api/superadmin/leads/stats
// @access  Private (Super Admin)
const getLeadStats = async (req, res) => {
    try {
        const totalLeads = await Lead.countDocuments();
        const newLeads = await Lead.countDocuments({ status: 'new' });
        const contactedLeads = await Lead.countDocuments({ status: 'contacted' });
        const qualifiedLeads = await Lead.countDocuments({ status: 'qualified' });
        const convertedLeads = await Lead.countDocuments({ status: 'converted' });
        const lostLeads = await Lead.countDocuments({ status: 'lost' });

        res.status(200).json({
            success: true,
            data: {
                total: totalLeads,
                new: newLeads,
                contacted: contactedLeads,
                qualified: qualifiedLeads,
                converted: convertedLeads,
                lost: lostLeads
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    getAllLeads,
    getLeadById,
    assignLead,
    updateLeadStatus,
    addLeadNote,
    getLeadStats
};
