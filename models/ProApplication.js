const mongoose = require('mongoose');
const PRO_TYPES = require('./User').PRO_TYPES;

const proApplicationSchema = new mongoose.Schema({
    // User applying to become PRO
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true
    },
    // Requested PRO type
    proType: {
        type: String,
        enum: Object.values(PRO_TYPES),
        required: true
    },
    // Application status
    status: {
        type: String,
        enum: ['pending', 'under_review', 'approved', 'rejected'],
        default: 'pending'
    },
    // Personal statement / reason for applying
    personalStatement: {
        type: String,
        maxlength: 2000
    },
    // Experience details
    experience: {
        yearsPlaying: Number,
        gamesPlayed: [String],
        previousBoosterExperience: Boolean,
        previousBoosterPlatforms: [String],
        streamingPlatform: String,
        streamingUrl: String,
        socialMediaHandles: {
            twitter: String,
            discord: String,
            youtube: String,
            twitch: String
        }
    },
    // Skills and certifications
    skills: [{
        game: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Game'
        },
        highestRank: String,
        mainRoles: [String],
        hoursPlayed: Number,
        certifications: [String]
    }],
    // Availability
    availability: {
        hoursPerWeek: Number,
        timezone: String,
        canWorkWeekends: Boolean
    },
    // Required documents/verification
    documents: [{
        type: {
            type: String,
            enum: ['id_verification', 'game_screenshot', 'rank_proof', 'other']
        },
        url: String,
        verified: {
            type: Boolean,
            default: false
        }
    }],
    // Admin review notes
    reviewNotes: {
        reviewerId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        notes: String,
        reviewedAt: Date
    },
    // Rejection reason
    rejectionReason: String,
    // Approved at
    approvedAt: Date,
    // Expires at (if not approved within time)
    expiresAt: {
        type: Date,
        default: () => new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days
    }
}, {
    timestamps: true
});

// Indexes
proApplicationSchema.index({ userId: 1 });
proApplicationSchema.index({ status: 1 });
proApplicationSchema.index({ proType: 1 });
proApplicationSchema.index({ createdAt: -1 });

// Static method to check if user has pending application
proApplicationSchema.statics.hasPendingApplication = async function(userId) {
    const application = await this.findOne({
        userId,
        status: 'pending'
    });
    return !!application;
};

// Static method to get application by user
proApplicationSchema.statics.getByUser = async function(userId) {
    return this.findOne({ userId }).sort({ createdAt: -1 });
};

module.exports = mongoose.model('ProApplication', proApplicationSchema);
module.exports.PRO_TYPES = PRO_TYPES;
