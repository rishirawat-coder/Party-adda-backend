const Service = require('../models/Service');
const mongoose = require('mongoose');

// @desc    Get all vendor services
// @route   GET /api/vendor/services
// @access  Private (Vendor)
const getVendorServices = async (req, res) => {
    try {
        const services = await Service.find({ vendor: req.user.id })
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            data: services
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Get single service
// @route   GET /api/vendor/services/:id
// @access  Private (Vendor)
const getServiceById = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid service id'
            });
        }

        const service = await Service.findOne({
            _id: req.params.id,
            vendor: req.user.id
        });

        if (!service) {
            return res.status(404).json({
                success: false,
                message: 'Service not found'
            });
        }

        res.status(200).json({
            success: true,
            data: service
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Create service
// @route   POST /api/vendor/services
// @access  Private (Vendor - Approved)
const createService = async (req, res) => {
    try {
        const service = await Service.create({
            ...req.body,
            vendor: req.user.id
        });

        res.status(201).json({
            success: true,
            message: 'Service created successfully',
            data: service
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Update service
// @route   PUT /api/vendor/services/:id
// @access  Private (Vendor)
const updateService = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid service id'
            });
        }

        const service = await Service.findOne({
            _id: req.params.id,
            vendor: req.user.id
        });

        if (!service) {
            return res.status(404).json({
                success: false,
                message: 'Service not found'
            });
        }

        const updatedService = await Service.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        res.status(200).json({
            success: true,
            message: 'Service updated successfully',
            data: updatedService
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Delete service
// @route   DELETE /api/vendor/services/:id
// @access  Private (Vendor)
const deleteService = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid service id'
            });
        }

        const service = await Service.findOne({
            _id: req.params.id,
            vendor: req.user.id
        });

        if (!service) {
            return res.status(404).json({
                success: false,
                message: 'Service not found'
            });
        }

        await Service.findByIdAndDelete(req.params.id);

        res.status(200).json({
            success: true,
            message: 'Service deleted successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    getVendorServices,
    getServiceById,
    createService,
    updateService,
    deleteService
};
