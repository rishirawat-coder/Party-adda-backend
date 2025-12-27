const express = require('express');
const router = express.Router();
const { protect, vendorOnly, approvedVendorOnly } = require('../middleware/auth');
const {
    getVendorServices,
    getServiceById,
    createService,
    updateService,
    deleteService
} = require('../controllers/vendorServiceController');

// All routes require vendor authentication
router.use(protect, vendorOnly);

/**
 * @swagger
 * /api/vendor/services:
 *   get:
 *     tags: [Vendor - Services]
 *     summary: Get all vendor services
 *     description: Retrieve all services created by the authenticated vendor
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Services retrieved successfully
 *       401:
 *         description: Not authorized
 */

/**
 * @swagger
 * /api/vendor/services:
 *   post:
 *     tags: [Vendor - Services]
 *     summary: Create new service
 *     description: Create a new service (only approved vendors can create)
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ServiceCreate'
 *     responses:
 *       201:
 *         description: Service created successfully
 *       403:
 *         description: Vendor not approved yet
 *       401:
 *         description: Not authorized
 */
router.route('/')
    .get(getVendorServices)
    .post(approvedVendorOnly, createService);

/**
 * @swagger
 * /api/vendor/services/{id}:
 *   get:
 *     tags: [Vendor - Services]
 *     summary: Get service by ID
 *     description: Get details of a specific service
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Service ID
 *     responses:
 *       200:
 *         description: Service details retrieved
 *       404:
 *         description: Service not found
 */

/**
 * @swagger
 * /api/vendor/services/{id}:
 *   put:
 *     tags: [Vendor - Services]
 *     summary: Update service
 *     description: Update an existing service
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Service ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               serviceName:
 *                 type: string
 *               description:
 *                 type: string
 *               features:
 *                 type: array
 *                 items:
 *                   type: string
 *               availability:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Service updated successfully
 *       404:
 *         description: Service not found
 */

/**
 * @swagger
 * /api/vendor/services/{id}:
 *   delete:
 *     tags: [Vendor - Services]
 *     summary: Delete service
 *     description: Delete a service
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Service ID
 *     responses:
 *       200:
 *         description: Service deleted successfully
 *       404:
 *         description: Service not found
 */
router.route('/:id')
    .get(getServiceById)
    .put(updateService)
    .delete(deleteService);

module.exports = router;
