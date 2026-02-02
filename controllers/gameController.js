const Game = require('../models/Game');
const logger = require('../config/logger');

// @desc    Get all games
// @route   GET /api/v1/games
// @access  Public
exports.getAllGames = async (req, res, next) => {
    try {
        const games = await Game.find({ isActive: true }).sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: games.length,
            data: games
        });
    } catch (error) {
        logger.error(`Error fetching games: ${error.message}`);
        next(error);
    }
};

// @desc    Get single game
// @route   GET /api/v1/games/:id
// @access  Public
exports.getGame = async (req, res, next) => {
    try {
        const game = await Game.findById(req.params.id);

        if (!game) {
            return res.status(404).json({
                success: false,
                error: 'Game not found'
            });
        }

        res.status(200).json({
            success: true,
            data: game
        });
    } catch (error) {
        logger.error(`Error fetching game ${req.params.id}: ${error.message}`);
        next(error);
    }
};

// @desc    Create game
// @route   POST /api/v1/games
// @access  Private/Admin
exports.createGame = async (req, res, next) => {
    try {
        const game = await Game.create(req.body);

        logger.info(`Game created: ${game.title} by user ${req.user.id}`);

        res.status(201).json({
            success: true,
            data: game
        });
    } catch (error) {
        logger.error(`Error creating game: ${error.message}`);
        next(error);
    }
};

// @desc    Update game
// @route   PUT /api/v1/games/:id
// @access  Private/Admin
exports.updateGame = async (req, res, next) => {
    try {
        const game = await Game.findByIdAndUpdate(
            req.params.id,
            { ...req.body, updatedAt: Date.now() },
            { new: true, runValidators: true }
        );

        if (!game) {
            return res.status(404).json({
                success: false,
                error: 'Game not found'
            });
        }

        logger.info(`Game updated: ${game.title} by user ${req.user.id}`);

        res.status(200).json({
            success: true,
            data: game
        });
    } catch (error) {
        logger.error(`Error updating game ${req.params.id}: ${error.message}`);
        next(error);
    }
};

// @desc    Delete game
// @route   DELETE /api/v1/games/:id
// @access  Private/Admin
exports.deleteGame = async (req, res, next) => {
    try {
        const game = await Game.findByIdAndUpdate(
            req.params.id,
            { isActive: false, updatedAt: Date.now() },
            { new: true }
        );

        if (!game) {
            return res.status(404).json({
                success: false,
                error: 'Game not found'
            });
        }

        logger.info(`Game soft deleted: ${game.title} by user ${req.user.id}`);

        res.status(200).json({
            success: true,
            data: {}
        });
    } catch (error) {
        logger.error(`Error deleting game ${req.params.id}: ${error.message}`);
        next(error);
    }
};
