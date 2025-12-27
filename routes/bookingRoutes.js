const express = require('express');
const router = express.Router();

const { getBookingPublicById, dummyPayBooking } = require('../controllers/bookingController');

/**
 * @swagger
 * /api/bookings/{id}:
 *   get:
 *     tags: [Public - Bookings]
 *     summary: Get booking details (public)
 *     description: Get booking details by booking ID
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
router.get('/:id', getBookingPublicById);

/**
 * @swagger
 * /api/bookings/{id}/pay/dummy:
 *   post:
 *     tags: [Public - Bookings]
 *     summary: Dummy payment for booking`
 *     description: Mark booking as paid using dummy payment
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
 *             $ref: '#/components/schemas/DummyPayment'
 *     responses:
 *       200:
 *         description: Payment successful
 *       400:
 *         description: Invalid request
 */
router.post('/:id/pay/dummy', dummyPayBooking);

module.exports = router;
