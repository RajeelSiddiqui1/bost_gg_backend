const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
    createOrder,
    getMyOrders,
    getProOrders,
    claimOrder,
    getOrder,
    sendChatMessage
} = require('../controllers/orderController');

router.post('/', protect, createOrder);
router.get('/me', protect, getMyOrders);
router.get('/available', protect, authorize('pro', 'admin'), getProOrders);
router.get('/:id', protect, getOrder);
router.put('/:id/claim', protect, authorize('pro', 'admin'), claimOrder);
router.post('/:id/chat', protect, sendChatMessage);

module.exports = router;
