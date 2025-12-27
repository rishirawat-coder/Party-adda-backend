const express = require('express');
const router = express.Router();
const { protect, superAdminOnly } = require('../middleware/auth');
const {
    loginSuperAdmin,
    getSuperAdminProfile
} = require('../controllers/superAdminAuthController');

/**
 * @swagger
 * /api/superadmin/auth/login:
 *   post:
 *     tags: [Super Admin - Auth]
 *     summary: Login as Super Admin
 *     description: Authenticate super admin and receive JWT token
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/SuperAdminLogin'
 *     responses:
 *       200:
 *         description: Login successful
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 token:
 *                   type: string
 *                 data:
 *                   type: object
 *       401:
 *         description: Invalid credentials
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post('/login', loginSuperAdmin);

/**
 * @swagger
 * /api/superadmin/auth/profile:
 *   get:
 *     tags: [Super Admin - Auth]
 *     summary: Get Super Admin profile
 *     description: Get authenticated super admin's profile information
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Profile retrieved successfully
 *       401:
 *         description: Not authorized
 */
router.get('/profile', protect, superAdminOnly, getSuperAdminProfile);

module.exports = router;
