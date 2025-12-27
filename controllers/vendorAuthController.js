const Vendor = require('../models/Vendor');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const generateToken = require('../utils/generateToken');
const { sendVerificationEmail, sendWelcomeEmail } = require('../utils/emailService');

// @desc    Register vendor
// @route   POST /api/vendor/signup
// @access  Public
const registerVendor = async (req, res) => {
    try {
        const {
            businessName,
            ownerName,
            email,
            password,
            phone,
            businessType,
            termsAccepted
        } = req.body;

        // Check if vendor already exists
        const vendorExists = await Vendor.findOne({ email });

        if (vendorExists) {
            return res.status(400).json({
                success: false,
                message: 'Vendor already exists with this email'
            });
        }

        // Check terms acceptance
        if (!termsAccepted) {
            return res.status(400).json({
                success: false,
                message: 'You must accept terms and conditions'
            });
        }

        // Generate email verification token
        const emailVerificationToken = crypto.randomBytes(32).toString('hex');

        // Create vendor
        const vendor = await Vendor.create({
            businessName,
            ownerName,
            email,
            password,
            phone,
            'profile.businessType': businessType,
            termsAccepted,
            termsAcceptedAt: new Date(),
            emailVerificationToken
        });

        // Send verification email
        try {
            await sendVerificationEmail(email, emailVerificationToken, ownerName);
        } catch (emailError) {
            console.error('Error sending verification email:', emailError);
        }

        // Generate token
        const token = generateToken(vendor._id, vendor.role);

        res.status(201).json({
            success: true,
            message: 'Vendor registered successfully. Please check your email for verification.',
            token,
            ...(process.env.NODE_ENV !== 'production' ? { emailVerificationToken } : {}),
            data: {
                id: vendor._id,
                businessName: vendor.businessName,
                ownerName: vendor.ownerName,
                email: vendor.email,
                phone: vendor.phone,
                status: vendor.status,
                role: vendor.role,
                emailVerified: vendor.emailVerified
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Verify email
// @route   GET /api/vendor/verify-email/:token
// @access  Public
const verifyEmail = async (req, res) => {
    try {
        const tokenParam = req.params.token;
        let vendor = await Vendor.findOne({ emailVerificationToken: tokenParam });

        if (!vendor) {
            try {
                const decoded = jwt.verify(tokenParam, process.env.JWT_SECRET);
                if (decoded && decoded.role === 'vendor' && decoded.id) {
                    vendor = await Vendor.findById(decoded.id);
                }
            } catch (e) {
            }
        }

        if (!vendor) {
            return res.status(400).json({
                success: false,
                message: 'Invalid verification token'
            });
        }

        vendor.emailVerified = true;
        vendor.emailVerificationToken = undefined;
        await vendor.save();

        res.status(200).json({
            success: true,
            message: 'Email verified successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Login vendor
// @route   POST /api/vendor/login
// @access  Public
const loginVendor = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Check if vendor exists
        const vendor = await Vendor.findOne({ email }).select('+password');

        if (!vendor) {
            return res.status(401).json({
                success: false,
                message: 'Invalid credentials'
            });
        }

        // Check if password matches
        const isPasswordMatch = await vendor.matchPassword(password);

        if (!isPasswordMatch) {
            return res.status(401).json({
                success: false,
                message: 'Invalid credentials'
            });
        }

        // Check if account is active
        if (!vendor.isActive) {
            return res.status(401).json({
                success: false,
                message: 'Account is deactivated. Please contact support.'
            });
        }

        // Generate token
        const token = generateToken(vendor._id, vendor.role);

        res.status(200).json({
            success: true,
            token,
            data: {
                id: vendor._id,
                businessName: vendor.businessName,
                ownerName: vendor.ownerName,
                email: vendor.email,
                phone: vendor.phone,
                status: vendor.status,
                emailVerified: vendor.emailVerified,
                role: vendor.role
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Get vendor profile
// @route   GET /api/vendor/profile
// @access  Private (Vendor)
const getVendorProfile = async (req, res) => {
    try {
        const vendor = await Vendor.findById(req.user.id);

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

// @desc    Update vendor profile
// @route   PUT /api/vendor/profile
// @access  Private (Vendor)
const updateVendorProfile = async (req, res) => {
    try {
        const {
            ownerName,
            phone,
            description,
            address,
            gstNumber,
            panNumber
        } = req.body;

        const vendor = await Vendor.findById(req.user.id);

        if (!vendor) {
            return res.status(404).json({
                success: false,
                message: 'Vendor not found'
            });
        }

        // Update fields
        if (ownerName) vendor.ownerName = ownerName;
        if (phone) vendor.phone = phone;
        if (description) vendor.profile.description = description;
        if (address) vendor.profile.address = { ...vendor.profile.address, ...address };
        if (gstNumber) vendor.profile.gstNumber = gstNumber;
        if (panNumber) vendor.profile.panNumber = panNumber;

        await vendor.save();

        res.status(200).json({
            success: true,
            message: 'Profile updated successfully',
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
    registerVendor,
    verifyEmail,
    loginVendor,
    getVendorProfile,
    updateVendorProfile
};
