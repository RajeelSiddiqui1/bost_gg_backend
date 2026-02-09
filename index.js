require('dotenv').config();
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const path = require('path');
const connectDB = require('./config/db');
const securityConfig = require('./config/security');
const { apiLimiter } = require('./middleware/rateLimiter');
const { errorHandler, notFound } = require('./middleware/errorHandler');
const logger = require('./config/logger');

// Import routes
const gameRoutes = require('./routes/games');
const offerRoutes = require('./routes/offers');
const authRoutes = require('./routes/auth');
const orderRoutes = require('./routes/orders');
const blogRoutes = require('./routes/blogRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Connect to database
connectDB();

// Security middleware
securityConfig(app);

// CORS configuration - Allow all localhost origins in development
const corsOptions = {
    origin: (origin, callback) => {
        // Allow requests with no origin (like mobile apps or curl requests)
        if (!origin) return callback(null, true);

        // In development, allow all localhost origins
        if (process.env.NODE_ENV !== 'production' && origin.startsWith('http://localhost:')) {
            return callback(null, true);
        }

        // In production, only allow specific origin
        if (origin === process.env.CORS_ORIGIN) {
            return callback(null, true);
        }

        callback(new Error('Not allowed by CORS'));
    },
    credentials: true,
    optionsSuccessStatus: 200
};
app.use(cors(corsOptions));

// Body parser middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// Request logging middleware
app.use((req, res, next) => {
    logger.info(`${req.method} ${req.originalUrl} - IP: ${req.ip}`);
    next();
});

// Serve static files from uploads directory
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// API Routes (v1)
app.use('/api/v1/games', gameRoutes);
app.use('/api/v1/offers', offerRoutes);
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/orders', orderRoutes);
app.use('/api/v1/blogs', blogRoutes);

// Legacy routes for backward compatibility (will be deprecated)
const Game = require('./models/Game');
const Offer = require('./models/Offer');
const mongoose = require('mongoose');

// Create simple schemas for missing models
const statSchema = new mongoose.Schema({
    label: String,
    value: String
});

const testimonialSchema = new mongoose.Schema({
    author: String,
    text: String,
    rating: Number,
    service: String
});

const guideSchema = new mongoose.Schema({
    title: String,
    image: String,
    game: String
});

const Stat = mongoose.models.Stat || mongoose.model('Stat', statSchema);
const Testimonial = mongoose.models.Testimonial || mongoose.model('Testimonial', testimonialSchema);
const Guide = mongoose.models.Guide || mongoose.model('Guide', guideSchema);

app.get('/api/games', async (req, res, next) => {
    try {
        const games = await Game.find({ isActive: true });
        res.json(games);
    } catch (error) {
        next(error);
    }
});

app.get('/api/offers', async (req, res, next) => {
    try {
        const offers = await Offer.find({ isActive: true });
        res.json(offers);
    } catch (error) {
        next(error);
    }
});

app.get('/api/stats', async (req, res, next) => {
    try {
        const stats = await Stat.find();
        res.json(stats);
    } catch (error) {
        next(error);
    }
});

app.get('/api/testimonials', async (req, res, next) => {
    try {
        const testimonials = await Testimonial.find();
        res.json(testimonials);
    } catch (error) {
        next(error);
    }
});

app.get('/api/guides', async (req, res, next) => {
    try {
        const guides = await Guide.find();
        res.json(guides);
    } catch (error) {
        next(error);
    }
});

// Health check endpoint
app.get('/health', (req, res) => {
    res.status(200).json({
        status: 'OK',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        environment: process.env.NODE_ENV || 'development'
    });
});

// 404 handler
app.use(notFound);

// Error handler (must be last)
app.use(errorHandler);

// Graceful shutdown
process.on('SIGTERM', () => {
    logger.info('SIGTERM signal received: closing HTTP server');
    server.close(() => {
        logger.info('HTTP server closed');
        process.exit(0);
    });
});

process.on('unhandledRejection', (err) => {
    logger.error(`Unhandled Rejection: ${err.message}`);
    process.exit(1);
});

const server = app.listen(PORT, () => {
    logger.info(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});

module.exports = app;
