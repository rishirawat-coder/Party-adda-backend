const express = require('express');
const router = express.Router();
const { protect, vendorOnly, approvedVendorOnly } = require('../middleware/auth');
const {
    getVendorPricing,
    getPricingById,
    createPricing,
    updatePricing,
    deletePricing
} = require('../controllers/vendorPricingController');

// All routes require vendor authentication
router.use(protect, vendorOnly);

/**
 * @swagger
 * /api/vendor/pricing:
 *   get:
 *     tags: [Vendor - Pricing]
 *     summary: Get all vendor pricing plans
 *     description: Retrieve all pricing plans created by the authenticated vendor
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Pricing plans retrieved successfully
 *       401:
 *         description: Not authorized
 */

/**
 * @swagger
 * /api/vendor/pricing:
 *   post:
 *     tags: [Vendor - Pricing]
 *     summary: Create new pricing plan
 *     description: Create a new pricing plan for a service (only approved vendors)
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/PricingCreate'
 *     responses:
 *       201:
 *         description: Pricing plan created successfully
 *       403:
 *         description: Vendor not approved yet
 *       404:
 *         description: Service not found
 */
router.route('/')
    .get(getVendorPricing)
    .post(approvedVendorOnly, createPricing);

/**
 * @swagger
 * /api/vendor/pricing/{id}:
 *   get:
 *     tags: [Vendor - Pricing]
 *     summary: Get pricing plan by ID
 *     description: Get details of a specific pricing plan
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Pricing plan ID
 *     responses:
 *       200:
 *         description: Pricing plan details retrieved
 *       404:
 *         description: Pricing plan not found
 */

/**
 * @swagger
 * /api/vendor/pricing/{id}:
 *   put:
 *     tags: [Vendor - Pricing]
 *     summary: Update pricing plan
 *     description: Update an existing pricing plan
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Pricing plan ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               price:
 *                 type: number
 *               maxGuests:
 *                 type: number
 *               includedFeatures:
 *                 type: array
 *                 items:
 *                   type: string
 *     responses:
 *       200:
 *         description: Pricing plan updated successfully
 *       404:
 *         description: Pricing plan not found
 */

/**
 * @swagger
 * /api/vendor/pricing/{id}:
 *   delete:
 *     tags: [Vendor - Pricing]
 *     summary: Delete pricing plan
 *     description: Delete a pricing plan
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Pricing plan ID
 *     responses:
 *       200:
 *         description: Pricing plan deleted successfully
 *       404:
 *         description: Pricing plan not found
 */
router.route('/:id')
    .get(getPricingById)
    .put(updatePricing)
    .delete(deletePricing);

module.exports = router;
