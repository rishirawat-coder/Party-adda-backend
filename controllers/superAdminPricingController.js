const Pricing = require('../models/Pricing');
const Service = require('../models/Service');
const mongoose = require('mongoose');

// @desc    Get all pricing plans
// @route   GET /api/superadmin/pricing
// @access  Private (Super Admin)
const getAllPricing = async (req, res) => {
    try {
        const { vendor, service, planType, page = 1, limit = 10 } = req.query;

        // Build filter
        const filter = {};
        if (vendor) filter.vendor = vendor;
        if (service) filter.service = service;
        if (planType) filter.planType = planType;

        const pricingPlans = await Pricing.find(filter)
            .populate('vendor', 'businessName email')
            .populate('service', 'serviceName category')
            .sort({ createdAt: -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit);

        const count = await Pricing.countDocuments(filter);

        res.status(200).json({
            success: true,
            data: pricingPlans,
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

// @desc    Get single pricing plan
// @route   GET /api/superadmin/pricing/:id
// @access  Private (Super Admin)
const getPricingById = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid pricing id'
            });
        }

        const pricing = await Pricing.findById(req.params.id)
            .populate('vendor', 'businessName email phone')
            .populate('service', 'serviceName category description');

        if (!pricing) {
            return res.status(404).json({
                success: false,
                message: 'Pricing plan not found'
            });
        }

        res.status(200).json({
            success: true,
            data: pricing
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Create pricing plan (Super Admin)
// @route   POST /api/superadmin/pricing
// @access  Private (Super Admin)
const createPricing = async (req, res) => {
    try {
        const pricing = await Pricing.create(req.body);

        res.status(201).json({
            success: true,
            message: 'Pricing plan created successfully',
            data: pricing
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Update pricing plan
// @route   PUT /api/superadmin/pricing/:id
// @access  Private (Super Admin)
const updatePricing = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid pricing id'
            });
        }

        const pricing = await Pricing.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!pricing) {
            return res.status(404).json({
                success: false,
                message: 'Pricing plan not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Pricing plan updated successfully',
            data: pricing
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Delete pricing plan
// @route   DELETE /api/superadmin/pricing/:id
// @access  Private (Super Admin)
const deletePricing = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid pricing id'
            });
        }

        const pricing = await Pricing.findByIdAndDelete(req.params.id);

        if (!pricing) {
            return res.status(404).json({
                success: false,
                message: 'Pricing plan not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Pricing plan deleted successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    getAllPricing,
    getPricingById,
    createPricing,
    updatePricing,
    deletePricing
};
