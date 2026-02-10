const mongoose = require('mongoose');
const slugify = require('slugify');

const gameSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Please add a game title'],
        trim: true,
        unique: true
    },
    slug: {
        type: String,
        unique: true
    },
    subtitle: {
        type: String,
        trim: true,
        default: ''
    },
    bgImage: {
        type: String,
        required: [true, 'Please add a background image']
    },
    characterImage: {
        type: String,
        default: ''
    },
    // Keep old 'image' field for backward compatibility
    image: {
        type: String
    },
    offersCount: {
        type: Number,
        required: [true, 'Please add offers count'],
        default: 0
    },
    displayOrder: {
        type: Number,
        default: 0
    },
    status: {
        type: String,
        enum: ['active', 'inactive'],
        default: 'active'
    },
    isActive: {
        type: Boolean,
        default: true
    },
    isPopular: {
        type: Boolean,
        default: false
    },
    isHot: {
        type: Boolean,
        default: false
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
});

// Create slug from title before saving
gameSchema.pre('save', async function () {
    if (this.isModified('title')) {
        this.slug = slugify(this.title, { lower: true, strict: true });
    }

    this.updatedAt = Date.now();
});

// Indexes for performance
gameSchema.index({ title: 1 });
gameSchema.index({ slug: 1 });
gameSchema.index({ displayOrder: 1 });
gameSchema.index({ status: 1 });

module.exports = mongoose.model('Game', gameSchema);
