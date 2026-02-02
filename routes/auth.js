const express = require('express');
const { signup, login, logout, getMe, verifyEmail } = require('../controllers/authController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.post('/signup', signup);
router.post('/login', login);
router.get('/logout', logout);
router.get('/me', protect, getMe);
router.get('/verify/:token', verifyEmail);

module.exports = router;
