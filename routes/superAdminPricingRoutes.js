const express = require('express');
const router = express.Router();
const { protect, superAdminOnly } = require('../middleware/auth');
const {
    getAllPricing,
    getPricingById,
    createPricing,
    updatePricing,
    deletePricing
} = require('../controllers/superAdminPricingController');

// All routes require authentication and super admin role
router.use(protect, superAdminOnly);

router.route('/')
    .get(getAllPricing)
    .post(createPricing);

router.route('/:id')
    .get(getPricingById)
    .put(updatePricing)
    .delete(deletePricing);

module.exports = router;
