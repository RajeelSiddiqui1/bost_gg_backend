const Game = require('../models/Game');
const logger = require('../config/logger');
const path = require('path');
const fs = require('fs');

// Helper function to delete file
const deleteFile = (filePath) => {
    if (filePath && fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
    }
};

// Helper function to get file URL
// Helper function to get file URL
const getFileUrl = (filename) => {
    return `/uploads/games/${filename}`;
};

// @desc    Get all active games (Public)
// @route   GET /api/games
// @access  Public
exports.getAllGames = async (req, res, next) => {
    try {
        const { status, isHot } = req.query;
        const query = { isActive: true };

        if (status) query.status = status;
        else query.status = 'active';

        if (isHot !== undefined) {
            query.isHot = isHot === 'true';
        }

        const games = await Game.find(query)
            .sort({ isPopular: -1, displayOrder: 1, createdAt: -1 })
            .select('-__v');

        res.status(200).json({
            success: true,
            count: games.length,
            data: games
        });
    } catch (error) {
        logger.error(`Error fetching games: ${error.message}`);
        res.status(500).json({ success: false, error: 'Server error' });
    }
};

// @desc    Get all games for admin (includes inactive)
// @route   GET /api/games/admin/all
// @access  Private/Admin
exports.getAdminGames = async (req, res, next) => {
    try {
        const games = await Game.find()
            .sort({ displayOrder: 1, createdAt: -1 })
            .select('-__v');

        res.status(200).json({
            success: true,
            count: games.length,
            data: games
        });
    } catch (error) {
        logger.error(`Error fetching admin games: ${error.message}`);
        res.status(500).json({ success: false, error: 'Server error' });
    }
};

// @desc    Get single game
// @route   GET /api/games/:id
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
        res.status(500).json({ success: false, error: 'Server error' });
    }
};

// @desc    Create game with images
// @route   POST /api/admin/games
// @access  Private/Admin
exports.createGame = async (req, res, next) => {
    try {
        const { title, subtitle, offersCount, displayOrder, status } = req.body;

        // Check if images were uploaded
        if (!req.files || !req.files.bgImage) {
            return res.status(400).json({
                success: false,
                error: 'Background image is required'
            });
        }

        const gameData = {
            title,
            subtitle: subtitle || '',
            bgImage: getFileUrl(req.files.bgImage[0].filename),
            characterImage: req.files.characterImage ? getFileUrl(req.files.characterImage[0].filename) : '',
            image: getFileUrl(req.files.bgImage[0].filename), // Backward compatibility
            offersCount: parseInt(offersCount) || 0,
            displayOrder: parseInt(displayOrder) || 0,
            status: status || 'active',
            isPopular: req.body.isPopular === 'true' || req.body.isPopular === true,
            isHot: req.body.isHot === 'true' || req.body.isHot === true
        };

        const game = await Game.create(gameData);

        logger.info(`Game created: ${game.title} by user ${req.user?.id || 'admin'}`);

        res.status(201).json({
            success: true,
            data: game
        });
    } catch (error) {
        logger.error(`Error creating game: ${error.message}`);

        // Delete uploaded files if game creation fails
        if (req.files) {
            if (req.files.bgImage) {
                const filePath = path.join(__dirname, '../uploads/games', req.files.bgImage[0].filename);
                deleteFile(filePath);
            }
            if (req.files.characterImage) {
                const filePath = path.join(__dirname, '../uploads/games', req.files.characterImage[0].filename);
                deleteFile(filePath);
            }
        }

        res.status(500).json({ success: false, error: error.message });
    }
};

// @desc    Update game
// @route   PUT /api/admin/games/:id
// @access  Private/Admin
exports.updateGame = async (req, res, next) => {
    try {
        let game = await Game.findById(req.params.id);

        if (!game) {
            return res.status(404).json({
                success: false,
                error: 'Game not found'
            });
        }

        const { title, subtitle, offersCount, displayOrder, status } = req.body;

        // Prepare update data
        const updateData = {
            title: title || game.title,
            subtitle: subtitle !== undefined ? subtitle : game.subtitle,
            offersCount: offersCount !== undefined ? (parseInt(offersCount) || 0) : game.offersCount,
            displayOrder: displayOrder !== undefined ? (parseInt(displayOrder) || 0) : game.displayOrder,
            status: status || game.status,
            isPopular: req.body.isPopular !== undefined ? (req.body.isPopular === 'true' || req.body.isPopular === true) : game.isPopular,
            isHot: req.body.isHot !== undefined ? (req.body.isHot === 'true' || req.body.isHot === true) : game.isHot,
            updatedAt: Date.now()
        };

        // Handle image updates
        if (req.files) {
            if (req.files.bgImage) {
                // Delete old background image
                if (game.bgImage) {
                    const oldFilename = path.basename(game.bgImage);
                    const oldFilePath = path.join(__dirname, '../uploads/games', oldFilename);
                    deleteFile(oldFilePath);
                }
                updateData.bgImage = getFileUrl(req.files.bgImage[0].filename);
                updateData.image = getFileUrl(req.files.bgImage[0].filename); // Backward compatibility
            }

            if (req.files.characterImage) {
                // Delete old character image
                if (game.characterImage) {
                    const oldFilename = path.basename(game.characterImage);
                    const oldFilePath = path.join(__dirname, '../uploads/games', oldFilename);
                    deleteFile(oldFilePath);
                }
                updateData.characterImage = getFileUrl(req.files.characterImage[0].filename);
            }
        }

        game = await Game.findByIdAndUpdate(
            req.params.id,
            updateData,
            { new: true, runValidators: true }
        );

        logger.info(`Game updated: ${game.title} by user ${req.user?.id || 'admin'}`);

        res.status(200).json({
            success: true,
            data: game
        });
    } catch (error) {
        logger.error(`Error updating game ${req.params.id}: ${error.message}`);
        res.status(500).json({ success: false, error: error.message });
    }
};

// @desc    Delete game (hard delete)
// @route   DELETE /api/v1/games/admin/:id
// @access  Private/Admin
exports.deleteGame = async (req, res, next) => {
    try {
        const game = await Game.findById(req.params.id);

        if (!game) {
            return res.status(404).json({
                success: false,
                error: 'Game not found'
            });
        }

        // Delete associated images
        if (game.bgImage) {
            const filename = path.basename(game.bgImage);
            const filePath = path.join(__dirname, '../uploads/games', filename);
            deleteFile(filePath);
        }
        if (game.characterImage) {
            const filename = path.basename(game.characterImage);
            const filePath = path.join(__dirname, '../uploads/games', filename);
            deleteFile(filePath);
        }

        await game.deleteOne();

        logger.info(`Game hard deleted: ${game.title} by user ${req.user?.id || 'admin'}`);

        res.status(200).json({
            success: true,
            message: 'Game deleted successfully'
        });
    } catch (error) {
        logger.error(`Error deleting game ${req.params.id}: ${error.message}`);
        res.status(500).json({ success: false, error: 'Server error' });
    }
};

// @desc    Toggle game status
// @route   PATCH /api/v1/games/admin/:id/status
// @access  Private/Admin
exports.toggleGameStatus = async (req, res, next) => {
    try {
        const game = await Game.findById(req.params.id);

        if (!game) {
            return res.status(404).json({
                success: false,
                error: 'Game not found'
            });
        }

        game.status = game.status === 'active' ? 'inactive' : 'active';
        game.isActive = game.status === 'active'; // Sync isActive with status
        game.updatedAt = Date.now();
        await game.save();

        logger.info(`Game status toggled: ${game.title} to ${game.status}`);

        res.status(200).json({
            success: true,
            data: game
        });
    } catch (error) {
        logger.error(`Error toggling game status ${req.params.id}: ${error.message}`);
        res.status(500).json({ success: false, error: 'Server error' });
    }
};

// @desc    Update display order for multiple games
// @route   PATCH /api/v1/games/admin/reorder
// @access  Private/Admin
exports.reorderGames = async (req, res, next) => {
    try {
        const { games } = req.body; // Array of { id, displayOrder }

        if (!games || !Array.isArray(games)) {
            return res.status(400).json({
                success: false,
                error: 'Invalid request format'
            });
        }

        // Update each game's display order
        const updatePromises = games.map(({ id, displayOrder }) =>
            Game.findByIdAndUpdate(id, { displayOrder, updatedAt: Date.now() })
        );

        await Promise.all(updatePromises);

        logger.info(`Games reordered by user ${req.user?.id || 'admin'}`);

        res.status(200).json({
            success: true,
            message: 'Games reordered successfully'
        });
    } catch (error) {
        logger.error(`Error reordering games: ${error.message}`);
        res.status(500).json({ success: false, error: 'Server error' });
    }
};
// @desc    Bulk delete games
// @route   DELETE /api/v1/games/admin/bulk
// @access  Private/Admin
exports.bulkDeleteGames = async (req, res, next) => {
    try {
        const { ids } = req.body;

        if (!ids || !Array.isArray(ids) || ids.length === 0) {
            return res.status(400).json({
                success: false,
                error: 'Please provide an array of game IDs'
            });
        }

        const games = await Game.find({ _id: { $in: ids } });

        // Delete associated images for each game
        for (const game of games) {
            if (game.bgImage) {
                const filename = path.basename(game.bgImage);
                const filePath = path.join(__dirname, '../uploads/games', filename);
                deleteFile(filePath);
            }
            if (game.characterImage) {
                const filename = path.basename(game.characterImage);
                const filePath = path.join(__dirname, '../uploads/games', filename);
                deleteFile(filePath);
            }
        }

        const result = await Game.deleteMany({ _id: { $in: ids } });

        logger.info(`Bulk delete games: ${result.deletedCount} games hard deleted by user ${req.user.id}`);

        res.status(200).json({
            success: true,
            count: result.deletedCount,
            data: {}
        });
    } catch (error) {
        logger.error(`Error bulk deleting games: ${error.message}`);
        res.status(500).json({ success: false, error: 'Server error' });
    }
};
