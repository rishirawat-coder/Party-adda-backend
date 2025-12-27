const jwt = require('jsonwebtoken');
const SuperAdmin = require('../models/SuperAdmin');
const Vendor = require('../models/Vendor');

// Protect routes - verify JWT token
const protect = async (req, res, next) => {
    const authHeader = typeof req.headers.authorization === 'string' ? req.headers.authorization.trim() : '';
    const xAuthTokenHeader = typeof req.headers['x-auth-token'] === 'string' ? req.headers['x-auth-token'].trim() : '';
    const xAccessTokenHeader = typeof req.headers['x-access-token'] === 'string' ? req.headers['x-access-token'].trim() : '';

    let token = '';

    if (authHeader) {
        const withoutBearerPrefix = authHeader.replace(/^bearer\s*:?/i, '').trim();
        token = withoutBearerPrefix.replace(/^bearer\s+/i, '').trim();
        if (!token) token = authHeader;
        token = token.split(/\s+/).filter(Boolean).slice(-1)[0] || '';
    } else if (xAuthTokenHeader) {
        
        token = xAuthTokenHeader;
    } else if (xAccessTokenHeader) {
        token = xAccessTokenHeader;
    }

    if (!token) {
        return res.status(401).json({
            success: false,
            message: 'Not authorized, no token'
        });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        if (decoded.role === 'superadmin') {
            req.user = await SuperAdmin.findById(decoded.id).select('-password');
        } else if (decoded.role === 'vendor') {
            req.user = await Vendor.findById(decoded.id).select('-password');
        } else {
            return res.status(401).json({
                success: false,
                message: 'Not authorized, invalid role'
            });
        }

        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: 'Not authorized, user not found'
            });
        }

        next();
    } catch (error) {
        console.error(error);
        return res.status(401).json({
            success: false,
            message: 'Not authorized, token failed'
        });
    }
};

// Super Admin only routes
const superAdminOnly = (req, res, next) => {
    if (req.user && req.user.role === 'superadmin') {
        next();
    } else {
        res.status(403).json({
            success: false,
            message: 'Not authorized as Super Admin'
        });
    }
};

// Vendor only routes
const vendorOnly = (req, res, next) => {
    if (req.user && req.user.role === 'vendor') {
        next();
    } else {
        res.status(403).json({
            success: false,
            message: 'Not authorized as Vendor'
        });
    }
};

// Check if vendor is approved
const approvedVendorOnly = (req, res, next) => {
    if (req.user && req.user.role === 'vendor' && req.user.status === 'approved') {
        next();
    } else {
        res.status(403).json({
            success: false,
            message: 'Vendor account not approved yet'
        });
    }
};

module.exports = { protect, superAdminOnly, vendorOnly, approvedVendorOnly };
