const express = require('express');
const router = express.Router();

const { protect, vendorOnly, approvedVendorOnly } = require('../middleware/auth');
const {
    getVendorLeads,
    getVendorLeadById,
    updateVendorLeadStatus,
    addVendorLeadNote,
    updateVendorLeadFollowUp
} = require('../controllers/leadController');

router.use(protect, vendorOnly);

/**
 * @swagger
 * /api/vendor/leads:
 *   get:
 *     tags: [Vendor - Leads]
 *     summary: Get assigned leads
 *     description: Get leads assigned to authenticated vendor
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Leads fetched successfully
 */
router.get('/', getVendorLeads);

/**
 * @swagger
 * /api/vendor/leads/{id}:
 *   get:
 *     tags: [Vendor - Leads]
 *     summary: Get single assigned lead
 *     description: Get a lead assigned to authenticated vendor by ID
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
 *         description: Lead fetched successfully
 *       404:
 *         description: Lead not found
 */
router.get('/:id', getVendorLeadById);

/**
 * @swagger
 * /api/vendor/leads/{id}/status:
 *   put:
 *     tags: [Vendor - Leads]
 *     summary: Update lead status
 *     description: Update status for assigned lead (approved vendor only)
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
 *                 enum: [new, contacted, qualified, converted, lost]
 *     responses:
 *       200:
 *         description: Lead status updated
 *       403:
 *         description: Vendor not approved yet
 */
router.put('/:id/status', approvedVendorOnly, updateVendorLeadStatus);

/**
 * @swagger
 * /api/vendor/leads/{id}/notes:
 *   post:
 *     tags: [Vendor - Leads]
 *     summary: Add lead note
 *     description: Add a note to assigned lead (approved vendor only)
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
 *             required: [text]
 *             properties:
 *               text:
 *                 type: string
 *     responses:
 *       200:
 *         description: Note added successfully
 *       403:
 *         description: Vendor not approved yet
 */
router.post('/:id/notes', approvedVendorOnly, addVendorLeadNote);

/**
 * @swagger
 * /api/vendor/leads/{id}/followup:
 *   put:
 *     tags: [Vendor - Leads]
 *     summary: Update follow-up date
 *     description: Set next follow-up date for assigned lead (approved vendor only)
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
 *             required: [nextFollowUp]
 *             properties:
 *               nextFollowUp:
 *                 type: string
 *                 format: date-time
 *     responses:
 *       200:
 *         description: Follow-up updated
 *       403:
 *         description: Vendor not approved yet
 */
router.put('/:id/followup', approvedVendorOnly, updateVendorLeadFollowUp);

module.exports = router;
