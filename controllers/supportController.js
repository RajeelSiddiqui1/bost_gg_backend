const Conversation = require('../models/Conversation');
const Message = require('../models/Message');
const User = require('../models/User');

// @desc    Get all conversations for the logged in user
// @route   GET /api/v1/support/conversations
// @access  Private
exports.getConversations = async (req, res) => {
    try {
        let conversations;

        // If admin, fetch all conversations
        if (req.user.role === 'admin') {
            conversations = await Conversation.find()
                .populate('participants', 'name email role')
                .sort('-updatedAt');
        } else {
            // Otherwise, fetch user's specific conversations
            conversations = await Conversation.find({ participants: req.user.id })
                .populate('participants', 'name email role')
                .sort('-updatedAt');
        }

        res.status(200).json({
            success: true,
            count: conversations.length,
            data: conversations
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
};

// @desc    Get messages for a specific conversation
// @route   GET /api/v1/support/conversations/:id/messages
// @access  Private
exports.getMessages = async (req, res) => {
    try {
        const conversation = await Conversation.findById(req.params.id);

        if (!conversation) {
            return res.status(404).json({ success: false, message: 'Conversation not found' });
        }

        // Check if user is part of the conversation or is admin
        if (!conversation.participants.includes(req.user.id) && req.user.role !== 'admin') {
            return res.status(403).json({ success: false, message: 'Not authorized to access this conversation' });
        }

        const messages = await Message.find({ conversationId: req.params.id })
            .populate('sender', 'name role')
            .sort('createdAt');

        res.status(200).json({
            success: true,
            count: messages.length,
            data: messages
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
};

// @desc    Create a new conversation or get existing one with admins
// @route   POST /api/v1/support/conversations
// @access  Public
exports.createConversation = async (req, res) => {
    try {
        // Find all admins
        const admins = await User.find({ role: 'admin' }).select('_id');
        const adminIds = admins.map(a => a._id);

        if (adminIds.length === 0) {
            return res.status(400).json({ success: false, message: 'No admins available to start a conversation' });
        }

        // If Guest (no req.user)
        if (!req.user) {
            // Return a virtual conversation object. We'll use the guestId from body or header if provided, 
            // or just a constant 'guest' for now.
            const guestId = req.body.guestId || `guest_${Math.random().toString(36).substr(2, 9)}`;
            return res.status(200).json({
                success: true,
                data: {
                    _id: guestId,
                    participants: adminIds,
                    status: 'open',
                    isGuest: true
                }
            });
        }

        // Check if a conversation between this user and all admins already exists
        let conversation = await Conversation.findOne({
            participants: { $all: [req.user.id, ...adminIds] }
        });

        // If not, create a new one
        if (!conversation) {
            conversation = await Conversation.create({
                participants: [req.user.id, ...adminIds],
                lastMessage: '',
                status: 'open'
            });
        }

        res.status(200).json({
            success: true,
            data: conversation
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
};

// @desc    Send a message in a conversation
// @route   POST /api/v1/support/conversations/:id/messages
// @access  Public
exports.sendMessage = async (req, res) => {
    try {
        const { text, guestId } = req.body;

        if (!text) {
            return res.status(400).json({ success: false, message: 'Message text is required' });
        }

        const io = require('../socket').getIO();

        // --- GUEST FLOW (No req.user OR it's a guest conversation) ---
        if (!req.user || req.params.id.startsWith('guest_')) {
            const virtualMsg = {
                _id: `msg_${Date.now()}`,
                conversationId: req.params.id,
                sender: { _id: guestId || req.params.id, name: 'Guest User', role: 'user' },
                text,
                createdAt: new Date().toISOString(),
                isGuest: true
            };

            // Emit to admins and the specific guest room
            io.to(req.params.id).emit('newSupportMessage', virtualMsg);
            io.to('admins_support').emit('newSupportMessage', virtualMsg);

            return res.status(201).json({
                success: true,
                data: virtualMsg
            });
        }

        // --- AUTHENTICATED FLOW ---
        const conversation = await Conversation.findById(req.params.id);

        if (!conversation) {
            return res.status(404).json({ success: false, message: 'Conversation not found' });
        }

        // Check auth
        if (!conversation.participants.includes(req.user.id) && req.user.role !== 'admin') {
            return res.status(403).json({ success: false, message: 'Not authorized to send messages in this conversation' });
        }

        const message = await Message.create({
            conversationId: conversation._id,
            sender: req.user.id,
            text
        });

        // Update conversation's last message
        conversation.lastMessage = text;
        await conversation.save();

        const populatedMessage = await Message.findById(message._id).populate('sender', 'name role');

        // Emit real-time message to the support chat room and admins
        io.to(conversation._id.toString()).emit('newSupportMessage', populatedMessage);
        io.to('admins_support').emit('newSupportMessage', populatedMessage);

        res.status(201).json({
            success: true,
            data: populatedMessage
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
};
