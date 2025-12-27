const Pricing = require('../models/Pricing');
const Service = require('../models/Service');
const mongoose = require('mongoose');

// @desc    Get all pricing plans for vendor
// @route   GET /api/vendor/pricing
// @access  Private (Vendor)
const getVendorPricing = async (req, res) => {
    try {
        const pricingPlans = await Pricing.find({ vendor: req.user.id })
            .populate('service', 'serviceName category')
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            data: pricingPlans
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Get single pricing plan
// @route   GET /api/vendor/pricing/:id
// @access  Private (Vendor)
const getPricingById = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid pricing id'
            });
        }

        const pricing = await Pricing.findOne({
            _id: req.params.id,
            vendor: req.user.id
        }).populate('service', 'serviceName category description');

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

// @desc    Create pricing plan
// @route   POST /api/vendor/pricing
// @access  Private (Vendor - Approved)
const createPricing = async (req, res) => {
    try {
        const { service } = req.body;
        if (!mongoose.Types.ObjectId.isValid(service)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid service id'
            });
        }

        // Verify the service belongs to this vendor
        const serviceExists = await Service.findOne({
            _id: service,
            vendor: req.user.id
        });

        if (!serviceExists) {
            return res.status(404).json({
                success: false,
                message: 'Service not found or does not belong to you'
            });
        }

        const pricing = await Pricing.create({
            ...req.body,
            vendor: req.user.id
        });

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
// @route   PUT /api/vendor/pricing/:id
// @access  Private (Vendor)
const updatePricing = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid pricing id'
            });
        }

        const pricing = await Pricing.findOne({
            _id: req.params.id,
            vendor: req.user.id
        });

        if (!pricing) {
            return res.status(404).json({
                success: false,
                message: 'Pricing plan not found'
            });
        }

        const updatedPricing = await Pricing.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        res.status(200).json({
            success: true,
            message: 'Pricing plan updated successfully',
            data: updatedPricing
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Delete pricing plan
// @route   DELETE /api/vendor/pricing/:id
// @access  Private (Vendor)
const deletePricing = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid pricing id'
            });
        }

        const pricing = await Pricing.findOne({
            _id: req.params.id,
            vendor: req.user.id
        });

        if (!pricing) {
            return res.status(404).json({
                success: false,
                message: 'Pricing plan not found'
            });
        }

        await Pricing.findByIdAndDelete(req.params.id);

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
    getVendorPricing,
    getPricingById,
    createPricing,
    updatePricing,
    deletePricing
};
