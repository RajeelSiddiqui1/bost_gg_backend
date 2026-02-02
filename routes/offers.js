const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const { validators, handleValidationErrors } = require('../middleware/validation');
const {
    getAllOffers,
    getOffer,
    createOffer,
    updateOffer,
    deleteOffer
} = require('../controllers/offerController');

// Public routes
router.get('/', [validators.pagination, handleValidationErrors], getAllOffers);
router.get('/:id', [validators.mongoId, handleValidationErrors], getOffer);

// Protected routes (admin only)
router.post('/', [protect, authorize('admin')], createOffer);
router.put('/:id', [protect, authorize('admin'), validators.mongoId, handleValidationErrors], updateOffer);
router.delete('/:id', [protect, authorize('admin'), validators.mongoId, handleValidationErrors], deleteOffer);

module.exports = router;
