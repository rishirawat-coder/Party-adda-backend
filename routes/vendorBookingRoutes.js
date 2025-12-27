const express = require('express');
const router = express.Router();

const { protect, vendorOnly, approvedVendorOnly } = require('../middleware/auth');
const {
    createVendorBooking,
    getVendorBookings,
    getVendorBookingById,
    updateVendorBookingStatus
} = require('../controllers/bookingController');

router.use(protect, vendorOnly);

/**
 * @swagger
 * /api/vendor/bookings:
 *   get:
 *     tags: [Vendor - Bookings]
 *     summary: Get vendor bookings
 *     description: List bookings for authenticated vendor
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *       - in: query
 *         name: paymentStatus
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Bookings fetched successfully
 *
 *   post:
 *     tags: [Vendor - Bookings]
 *     summary: Create booking from assigned lead
 *     description: Create a booking for an assigned lead (approved vendor only)
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/BookingCreate'
 *     responses:
 *       201:
 *         description: Booking created successfully
 *       403:
 *         description: Vendor not approved yet
 */
router.route('/')
    .get(getVendorBookings)
    .post(approvedVendorOnly, createVendorBooking);

/**
 * @swagger
 * /api/vendor/bookings/{id}:
 *   get:
 *     tags: [Vendor - Bookings]
 *     summary: Get booking by ID
 *     description: Get a booking belonging to authenticated vendor
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Booking fetched successfully
 *       404:
 *         description: Booking not found
 */
router.get('/:id', getVendorBookingById);

/**
 * @swagger
 * /api/vendor/bookings/{id}/status:
 *   put:
 *     tags: [Vendor - Bookings]
 *     summary: Update booking status
 *     description: Update booking status (approved vendor only)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [status]
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [pending, confirmed, cancelled, completed]
 *     responses:
 *       200:
 *         description: Booking status updated
 *       403:
 *         description: Vendor not approved yet
 */
router.put('/:id/status', approvedVendorOnly, updateVendorBookingStatus);

module.exports = router;
