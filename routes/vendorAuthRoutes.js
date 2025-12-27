const express = require('express');
const router = express.Router();
const { protect, vendorOnly } = require('../middleware/auth');
const {
    registerVendor,
    verifyEmail,
    loginVendor,
    getVendorProfile,
    updateVendorProfile
} = require('../controllers/vendorAuthController');

/**
 * @swagger
 * /api/vendor/auth/signup:
 *   post:
 *     tags: [Vendor - Auth]
 *     summary: Register new vendor
 *     description: Create a new vendor account with business details
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/VendorSignup'
 *     responses:
 *       201:
 *         description: Vendor registered successfully
 *       400:
 *         description: Validation error or vendor already exists
 */
router.post('/signup', registerVendor);

/**
 * @swagger
 * /api/vendor/auth/verify-email/{token}:
 *   get:
 *     tags: [Vendor - Auth]
 *     summary: Verify vendor email
 *     description: Verify vendor email address using token sent via email
 *     parameters:
 *       - in: path
 *         name: token
 *         required: true
 *         schema:
 *           type: string
 *         description: Email verification token
 *     responses:
 *       200:
 *         description: Email verified successfully
 *       400:
 *         description: Invalid verification token
 */
router.get('/verify-email/:token', verifyEmail);

/**
 * @swagger
 * /api/vendor/auth/login:
 *   post:
 *     tags: [Vendor - Auth]
 *     summary: Login vendor
 *     description: Authenticate vendor and receive JWT token
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/VendorLogin'
 *     responses:
 *       200:
 *         description: Login successful
 *       401:
 *         description: Invalid credentials or account deactivated
 */
router.post('/login', loginVendor);

/**
 * @swagger
 * /api/vendor/auth/profile:
 *   get:
 *     tags: [Vendor - Auth]
 *     summary: Get vendor profile
 *     description: Get authenticated vendor's profile information
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Profile retrieved successfully
 *       401:
 *         description: Not authorized
 */
router.get('/profile', protect, vendorOnly, getVendorProfile);

/**
 * @swagger
 * /api/vendor/auth/profile:
 *   put:
 *     tags: [Vendor - Auth]
 *     summary: Update vendor profile
 *     description: Update vendor profile information
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               ownerName:
 *                 type: string
 *               phone:
 *                 type: string
 *               description:
 *                 type: string
 *               address:
 *                 type: object
 *               gstNumber:
 *                 type: string
 *               panNumber:
 *                 type: string
 *     responses:
 *       200:
 *         description: Profile updated successfully
 *       401:
 *         description: Not authorized
 */
router.put('/profile', protect, vendorOnly, updateVendorProfile);

module.exports = router;
