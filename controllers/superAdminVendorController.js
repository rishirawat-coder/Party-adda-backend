const Vendor = require('../models/Vendor');
const { sendVendorApprovalEmail, sendVendorRejectionEmail } = require('../utils/emailService');

// @desc    Get all vendors
// @route   GET /api/superadmin/vendors
// @access  Private (Super Admin)
const getAllVendors = async (req, res) => {
    try {
        const { status, isActive, search, page = 1, limit = 10 } = req.query;

        // Build filter
        const filter = {};
        if (status) filter.status = status;
        if (isActive !== undefined) filter.isActive = isActive;
        if (search) {
            filter.$or = [
                { businessName: { $regex: search, $options: 'i' } },
                { ownerName: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } }
            ];
        }

        const vendors = await Vendor.find(filter)
            .select('-password')
            .sort({ createdAt: -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit);

        const count = await Vendor.countDocuments(filter);

        res.status(200).json({
            success: true,
            data: vendors,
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

// @desc    Get single vendor details
// @route   GET /api/superadmin/vendors/:id
// @access  Private (Super Admin)
const getVendorById = async (req, res) => {
    try {
        const vendor = await Vendor.findById(req.params.id)
            .select('-password')
            .populate('approvedBy', 'name email')
            .populate('rejectedBy', 'name email')
            .populate('deactivatedBy', 'name email');

        if (!vendor) {
            return res.status(404).json({
                success: false,
                message: 'Vendor not found'
            });
        }

        res.status(200).json({
            success: true,
            data: vendor
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Approve vendor
// @route   PUT /api/superadmin/vendors/:id/approve
// @access  Private (Super Admin)
const approveVendor = async (req, res) => {
    try {
        const vendor = await Vendor.findById(req.params.id);

        if (!vendor) {
            return res.status(404).json({
                success: false,
                message: 'Vendor not found'
            });
        }

        if (vendor.status === 'approved') {
            return res.status(400).json({
                success: false,
                message: 'Vendor is already approved'
            });
        }

        vendor.status = 'approved';
        vendor.approvedBy = req.user.id;
        vendor.approvedAt = new Date();
        vendor.isActive = true;

        await vendor.save();

        // Send approval email
        try {
            await sendVendorApprovalEmail(vendor.email, vendor.businessName);
        } catch (emailError) {
            console.error('Error sending approval email:', emailError);
        }

        res.status(200).json({
            success: true,
            message: 'Vendor approved successfully',
            data: vendor
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Reject vendor
// @route   PUT /api/superadmin/vendors/:id/reject
// @access  Private (Super Admin)
const rejectVendor = async (req, res) => {
    try {
        const { reason } = req.body;
        const vendor = await Vendor.findById(req.params.id);

        if (!vendor) {
            return res.status(404).json({
                success: false,
                message: 'Vendor not found'
            });
        }

        vendor.status = 'rejected';
        vendor.rejectedBy = req.user.id;
        vendor.rejectedAt = new Date();
        vendor.rejectionReason = reason || 'Not specified';
        vendor.isActive = false;

        await vendor.save();

        // Send rejection email
        try {
            await sendVendorRejectionEmail(vendor.email, vendor.businessName, reason);
        } catch (emailError) {
            console.error('Error sending rejection email:', emailError);
        }

        res.status(200).json({
            success: true,
            message: 'Vendor rejected',
            data: vendor
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Deactivate vendor
// @route   PUT /api/superadmin/vendors/:id/deactivate
// @access  Private (Super Admin)
const deactivateVendor = async (req, res) => {
    try {
        const { reason } = req.body;
        const vendor = await Vendor.findById(req.params.id);

        if (!vendor) {
            return res.status(404).json({
                success: false,
                message: 'Vendor not found'
            });
        }

        vendor.isActive = false;
        vendor.deactivatedBy = req.user.id;
        vendor.deactivatedAt = new Date();
        vendor.deactivationReason = reason || 'Not specified';

        await vendor.save();

        res.status(200).json({
            success: true,
            message: 'Vendor deactivated successfully',
            data: vendor
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Activate vendor
// @route   PUT /api/superadmin/vendors/:id/activate
// @access  Private (Super Admin)
const activateVendor = async (req, res) => {
    try {
        const vendor = await Vendor.findById(req.params.id);

        if (!vendor) {
            return res.status(404).json({
                success: false,
                message: 'Vendor not found'
            });
        }

        vendor.isActive = true;
        await vendor.save();

        res.status(200).json({
            success: true,
            message: 'Vendor activated successfully',
            data: vendor
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    getAllVendors,
    getVendorById,
    approveVendor,
    rejectVendor,
    deactivateVendor,
    activateVendor
};
