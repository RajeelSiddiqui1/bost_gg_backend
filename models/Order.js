const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    pro: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    offer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Offer',
        required: true
    },
    amount: { type: Number, required: true },
    currency: { type: String, default: 'PKR' },
    status: {
        type: String,
        enum: ['pending', 'processing', 'completed', 'disputed', 'cancelled'],
        default: 'pending'
    },

    // Detailed Service Data
    contactInfo: {
        discord: { type: String },
        email: { type: String }
    },
    selectedOptions: { type: Object }, // Stores chosen add-ons
    calcValue: { type: Number }, // Slider value (e.g., Level 80)
    transactionId: { type: String }, // To group orders from same checkout

    chat: [{
        sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        message: String,
        timestamp: { type: Date, default: Date.now }
    }],
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
});

orderSchema.pre('save', function (next) {
    this.updatedAt = Date.now();
    next();
});

module.exports = mongoose.model('Order', orderSchema);
