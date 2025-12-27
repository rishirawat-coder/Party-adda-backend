const express = require('express');
const router = express.Router();

const { createLead } = require('../controllers/leadController');

/**
 * @swagger
 * /api/leads:
 *   post:
 *     tags: [Public - Leads]
 *     summary: Create lead (public)
 *     description: Create a new lead from website/public form
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/LeadCreate'
 *     responses:
 *       201:
 *         description: Lead created successfully
 *       400:
 *         description: Validation error
 */
router.post('/', createLead);

module.exports = router;
