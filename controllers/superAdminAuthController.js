const SuperAdmin = require('../models/SuperAdmin');
const generateToken = require('../utils/generateToken');

// @desc    Login Super Admin
// @route   POST /api/superadmin/login
// @access  Public
const loginSuperAdmin = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Check if user exists
        const admin = await SuperAdmin.findOne({ email }).select('+password');

        if (!admin) {
            return res.status(401).json({
                success: false,
                message: 'Invalid credentials'
            });
        }

        // Check if password matches
        const isPasswordMatch = await admin.matchPassword(password);

        if (!isPasswordMatch) {
            return res.status(401).json({
                success: false,
                message: 'Invalid credentials'
            });
        }

        // Check if account is active
        if (!admin.isActive) {
            return res.status(401).json({
                success: false,
                message: 'Account is deactivated'
            });
        }

        // Generate token
        const token = generateToken(admin._id, admin.role);

        res.status(200).json({
            success: true,
            token,
            data: {
                id: admin._id,
                name: admin.name,
                email: admin.email,
                role: admin.role
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Get Super Admin Profile
// @route   GET /api/superadmin/profile
// @access  Private (Super Admin)
const getSuperAdminProfile = async (req, res) => {
    try {
        const admin = await SuperAdmin.findById(req.user.id);

        res.status(200).json({
            success: true,
            data: admin
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    loginSuperAdmin,
    getSuperAdminProfile
};
