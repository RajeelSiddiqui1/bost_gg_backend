const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const { validators, handleValidationErrors } = require('../middleware/validation');
const {
    getAllGames,
    getGame,
    createGame,
    updateGame,
    deleteGame
} = require('../controllers/gameController');

// Public routes
router.get('/', getAllGames);
router.get('/:id', [validators.mongoId, handleValidationErrors], getGame);

// Protected routes (admin only)
router.post('/', [protect, authorize('admin')], createGame);
router.put('/:id', [protect, authorize('admin'), validators.mongoId, handleValidationErrors], updateGame);
router.delete('/:id', [protect, authorize('admin'), validators.mongoId, handleValidationErrors], deleteGame);

module.exports = router;
