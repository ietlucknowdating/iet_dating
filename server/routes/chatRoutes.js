import express from 'express';
import Message from '../models/Message.js';
import Match from '../models/Match.js';
import User from '../models/User.js';

const router = express.Router();

// Get chat messages for a match
router.get('/:matchId', async (req, res) => {
    try {
        const { uniqueId } = req.query;

        // Verify user is part of this match
        const user = await User.findOne({ uniqueId });
        if (!user) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        const match = await Match.findById(req.params.matchId);
        if (!match) {
            return res.status(404).json({ error: 'Match not found' });
        }

        const isParticipant =
            match.user1.toString() === user._id.toString() ||
            match.user2.toString() === user._id.toString();

        if (!isParticipant) {
            return res.status(403).json({ error: 'Not part of this match' });
        }

        if (!match.isRevealed || !match.chatEnabled) {
            return res.status(403).json({ error: 'Chat not available yet' });
        }

        const messages = await Message.find({ match: match._id })
            .sort({ sentAt: 1 })
            .limit(100);

        // Mark messages as read
        await Message.updateMany(
            { match: match._id, sender: { $ne: user._id }, isRead: false },
            { isRead: true }
        );

        res.json({
            success: true,
            messages: messages.map(m => ({
                id: m._id,
                content: m.content,
                isOwn: m.sender.toString() === user._id.toString(),
                sentAt: m.sentAt,
                isRead: m.isRead
            }))
        });
    } catch (error) {
        res.status(500).json({ error: 'Server error', message: error.message });
    }
});

// Send a message
router.post('/:matchId', async (req, res) => {
    try {
        const { uniqueId, content } = req.body;

        if (!content || content.trim().length === 0) {
            return res.status(400).json({ error: 'Message cannot be empty' });
        }

        if (content.length > 1000) {
            return res.status(400).json({ error: 'Message too long' });
        }

        const user = await User.findOne({ uniqueId });
        if (!user) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        const match = await Match.findById(req.params.matchId);
        if (!match || !match.chatEnabled) {
            return res.status(403).json({ error: 'Chat not available' });
        }

        const message = await Message.create({
            match: match._id,
            sender: user._id,
            content: content.trim()
        });

        res.json({
            success: true,
            message: {
                id: message._id,
                content: message.content,
                isOwn: true,
                sentAt: message.sentAt
            }
        });
    } catch (error) {
        res.status(500).json({ error: 'Server error', message: error.message });
    }
});

export default router;
