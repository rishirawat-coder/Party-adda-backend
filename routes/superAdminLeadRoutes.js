const express = require('express');
const router = express.Router();
const { protect, superAdminOnly } = require('../middleware/auth');
const {
    getAllLeads,
    getLeadById,
    assignLead,
    updateLeadStatus,
    addLeadNote,
    getLeadStats
} = require('../controllers/superAdminLeadController');

// All routes require authentication and super admin role
router.use(protect, superAdminOnly);

router.get('/stats', getLeadStats);
router.get('/', getAllLeads);
router.get('/:id', getLeadById);
router.put('/:id/assign', assignLead);
router.put('/:id/status', updateLeadStatus);
router.post('/:id/notes', addLeadNote);

module.exports = router;
