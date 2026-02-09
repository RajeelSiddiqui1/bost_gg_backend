const Blog = require('../models/Blog');
const logger = require('../config/logger');
const path = require('path');
const fs = require('fs');

// Helper to generate slug from title
const slugify = (text) => {
    return text
        .toString()
        .toLowerCase()
        .trim()
        .replace(/\s+/g, '-')     // Replace spaces with -
        .replace(/[^\w-]+/g, '')  // Remove all non-word chars
        .replace(/--+/g, '-');    // Replace multiple - with single -
};

// Helper function to delete file
const deleteFile = (filePath) => {
    if (filePath && fs.existsSync(filePath)) {
        try {
            fs.unlinkSync(filePath);
        } catch (err) {
            logger.error(`Error deleting file: ${err.message}`);
        }
    }
};

// @desc    Get all blogs (Public)
// @route   GET /api/blogs
// @access  Public
exports.getAllBlogs = async (req, res) => {
    try {
        const { category, search, featured, limit = 10, page = 1 } = req.query;
        let query = { status: 'published' };

        if (category) query.category = category;
        if (featured) query.isFeatured = featured === 'true';
        if (search) {
            query.$text = { $search: search };
        }

        const blogs = await Blog.find(query)
            .sort({ isFeatured: -1, createdAt: -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit)
            .select('-__v');

        const total = await Blog.countDocuments(query);

        res.status(200).json({
            success: true,
            count: blogs.length,
            total,
            pages: Math.ceil(total / limit),
            data: blogs
        });
    } catch (error) {
        logger.error(`Error fetching blogs: ${error.message}`);
        res.status(500).json({ success: false, error: 'Server error' });
    }
};

// @desc    Get single blog by slug
// @route   GET /api/blogs/:slug
// @access  Public
exports.getBlogBySlug = async (req, res) => {
    try {
        const blog = await Blog.findOne({ slug: req.params.slug, status: 'published' });

        if (!blog) {
            return res.status(404).json({ success: false, error: 'Blog post not found' });
        }

        // Increment views
        blog.views += 1;
        await blog.save();

        res.status(200).json({ success: true, data: blog });
    } catch (error) {
        logger.error(`Error fetching blog: ${error.message}`);
        res.status(500).json({ success: false, error: 'Server error' });
    }
};

// @desc    Create blog (Admin)
// @route   POST /api/admin/blogs
// @access  Private/Admin
exports.createBlog = async (req, res) => {
    try {
        const { title, content, category, shortDescription, isFeatured, status, author } = req.body;

        const slug = slugify(title);

        // Check for duplicate slug
        const existingBlog = await Blog.findOne({ slug });
        const finalSlug = existingBlog ? `${slug}-${Date.now()}` : slug;

        const blogData = {
            title,
            slug: finalSlug,
            content,
            category,
            shortDescription,
            isFeatured: isFeatured === 'true',
            status: status || 'published',
            author: author || 'BoostGG Team',
            image: req.file ? `/uploads/blogs/${req.file.filename}` : 'no-image.jpg'
        };

        const blog = await Blog.create(blogData);
        logger.info(`Blog created: ${blog.title} by admin`);

        res.status(201).json({ success: true, data: blog });
    } catch (error) {
        logger.error(`Error creating blog: ${error.message}`);
        if (req.file) {
            deleteFile(path.join(__dirname, '../uploads/blogs', req.file.filename));
        }
        res.status(500).json({ success: false, error: error.message });
    }
};

// @desc    Update blog (Admin)
// @route   PUT /api/admin/blogs/:id
// @access  Private/Admin
exports.updateBlog = async (req, res) => {
    try {
        let blog = await Blog.findById(req.params.id);

        if (!blog) {
            return res.status(404).json({ success: false, error: 'Blog not found' });
        }

        const { title, content, category, shortDescription, isFeatured, status, author } = req.body;

        const updateData = {
            title: title || blog.title,
            content: content || blog.content,
            category: category || blog.category,
            shortDescription: shortDescription || blog.shortDescription,
            isFeatured: isFeatured !== undefined ? isFeatured === 'true' : blog.isFeatured,
            status: status || blog.status,
            author: author || blog.author,
            updatedAt: Date.now()
        };

        if (title && title !== blog.title) {
            updateData.slug = slugify(title);
        }

        if (req.file) {
            // Delete old image
            if (blog.image && blog.image !== 'no-image.jpg') {
                const oldFilename = path.basename(blog.image);
                deleteFile(path.join(__dirname, '../uploads/blogs', oldFilename));
            }
            updateData.image = `/uploads/blogs/${req.file.filename}`;
        }

        blog = await Blog.findByIdAndUpdate(req.params.id, updateData, {
            new: true,
            runValidators: true
        });

        res.status(200).json({ success: true, data: blog });
    } catch (error) {
        logger.error(`Error updating blog: ${error.message}`);
        res.status(500).json({ success: false, error: error.message });
    }
};

// @desc    Delete blog (Admin)
// @route   DELETE /api/admin/blogs/:id
// @access  Private/Admin
exports.deleteBlog = async (req, res) => {
    try {
        const blog = await Blog.findById(req.params.id);

        if (!blog) {
            return res.status(404).json({ success: false, error: 'Blog not found' });
        }

        // Delete associated image
        if (blog.image && blog.image !== 'no-image.jpg') {
            const filename = path.basename(blog.image);
            deleteFile(path.join(__dirname, '../uploads/blogs', filename));
        }

        await blog.deleteOne();
        logger.info(`Blog deleted: ${blog.title}`);

        res.status(200).json({ success: true, message: 'Blog deleted successfully' });
    } catch (error) {
        logger.error(`Error deleting blog: ${error.message}`);
        res.status(500).json({ success: false, error: 'Server error' });
    }
};
