const express = require('express');
const router = express.Router();
const {
    getAllBlogs,
    getBlogBySlug,
    getBlogById,
    createBlog,
    updateBlog,
    deleteBlog
} = require('../controllers/blogController');
const { protect, authorize } = require('../middleware/auth');
const blogUpload = require('../middleware/blogUpload');

// Public Routes
router.get('/', getAllBlogs);
router.get('/:slug', getBlogBySlug);

// Admin Protected Routes
router.get('/admin/:id', protect, authorize('admin'), getBlogById);
router.post('/admin', protect, authorize('admin'), blogUpload.single('image'), createBlog);
router.put('/admin/:id', protect, authorize('admin'), blogUpload.single('image'), updateBlog);
router.delete('/admin/:id', protect, authorize('admin'), deleteBlog);

module.exports = router;
