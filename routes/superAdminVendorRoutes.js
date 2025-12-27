const express = require('express');
const router = express.Router();
const { protect, superAdminOnly } = require('../middleware/auth');
const {
    getAllVendors,
    getVendorById,
    approveVendor,
    rejectVendor,
    deactivateVendor,
    activateVendor
} = require('../controllers/superAdminVendorController');

// All routes require authentication and super admin role
router.use(protect, superAdminOnly);

router.get('/', getAllVendors);
router.get('/:id', getVendorById);
router.put('/:id/approve', approveVendor);
router.put('/:id/reject', rejectVendor);
router.put('/:id/deactivate', deactivateVendor);
router.put('/:id/activate', activateVendor);

module.exports = router;
