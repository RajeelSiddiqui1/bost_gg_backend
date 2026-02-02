const Order = require('../models/Order');
const User = require('../models/User');

exports.createOrder = async (req, res) => {
    try {
        const { items, contactInfo, paymentMethod } = req.body;
        const transactionId = `TXN-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

        if (!items || items.length === 0) {
            return res.status(400).json({ success: false, message: 'No items in cart' });
        }

        const orders = [];
        for (const item of items) {
            const orderCount = await Order.countDocuments();
            const orderId = `BGG-${1000 + orderCount}`; // BoostGG order ID format

            const order = await Order.create({
                user: req.user.id,
                offer: item.id,
                amount: item.price,
                contactInfo: contactInfo,
                selectedOptions: item.selectedOptions,
                calcValue: item.calcValue,
                transactionId: transactionId,
                status: 'pending'
            });
            orders.push(order);
        }

        res.status(201).json({
            success: true,
            message: 'Orders placed successfully',
            transactionId,
            orders
        });
    } catch (err) {
        res.status(400).json({ success: false, message: err.message });
    }
};

exports.getMyOrders = async (req, res) => {
    try {
        const orders = await Order.find({ user: req.user.id })
            .populate('offer', 'title image game')
            .populate('pro', 'name')
            .sort('-createdAt');

        res.status(200).json({ success: true, count: orders.length, data: orders });
    } catch (err) {
        res.status(400).json({ success: false, message: err.message });
    }
};

exports.getProOrders = async (req, res) => {
    try {
        // Available orders for PROs (pending)
        const orders = await Order.find({ status: 'pending', pro: { $exists: false } })
            .populate('offer', 'title image game')
            .sort('-createdAt');

        res.status(200).json({ success: true, data: orders });
    } catch (err) {
        res.status(400).json({ success: false, message: err.message });
    }
};

exports.claimOrder = async (req, res) => {
    try {
        let order = await Order.findById(req.params.id);
        if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

        if (order.pro) return res.status(400).json({ success: false, message: 'Order already claimed' });

        order.pro = req.user.id;
        order.status = 'processing';
        await order.save();

        res.status(200).json({ success: true, data: order });
    } catch (err) {
        res.status(400).json({ success: false, message: err.message });
    }
};

exports.getOrder = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id)
            .populate('offer')
            .populate('user', 'name')
            .populate('pro', 'name');

        if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

        res.status(200).json({ success: true, data: order });
    } catch (err) {
        res.status(400).json({ success: false, message: err.message });
    }
};

exports.sendChatMessage = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id);
        if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

        const { message } = req.body;
        order.chat.push({
            sender: req.user.id,
            message: message
        });

        await order.save();
        res.status(200).json({ success: true, data: order });
    } catch (err) {
        res.status(400).json({ success: false, message: err.message });
    }
};
