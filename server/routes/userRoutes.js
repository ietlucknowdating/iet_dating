import express from 'express';
import User from '../models/User.js';
import Match from '../models/Match.js';

const router = express.Router();

// Get user by unique ID
router.get('/:uniqueId', async (req, res) => {
    try {
        const user = await User.findOne({ uniqueId: req.params.uniqueId })
            .select('-phone -email -realName'); // Don't expose sensitive info

        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        res.json({ success: true, user });
    } catch (error) {
        res.status(500).json({ error: 'Server error', message: error.message });
    }
});

// Get user's match
router.get('/:uniqueId/match', async (req, res) => {
    try {
        const user = await User.findOne({ uniqueId: req.params.uniqueId });

        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        if (!user.matchedWith) {
            return res.json({
                success: true,
                hasMatch: false,
                message: 'No match yet. Wait for the reveal date!'
            });
        }

        const match = await Match.findOne({
            $or: [
                { user1: user._id },
                { user2: user._id }
            ]
        });

        if (!match || !match.isRevealed) {
            return res.json({
                success: true,
                hasMatch: true,
                isRevealed: false,
                message: 'Your match will be revealed soon!'
            });
        }

        const matchedUser = await User.findById(user.matchedWith)
            .select('nickname bio matchScore');

        res.json({
            success: true,
            hasMatch: true,
            isRevealed: true,
            match: {
                nickname: matchedUser.nickname,
                bio: matchedUser.bio,
                score: match.matchScore,
                chatEnabled: match.chatEnabled,
                identityRevealed: match.identityRevealed
            },
            matchId: match._id
        });
    } catch (error) {
        res.status(500).json({ error: 'Server error', message: error.message });
    }
});

// Request identity reveal
router.post('/:uniqueId/request-reveal', async (req, res) => {
    try {
        const user = await User.findOne({ uniqueId: req.params.uniqueId });

        if (!user || !user.matchedWith) {
            return res.status(404).json({ error: 'No match found' });
        }

        const match = await Match.findOne({
            $or: [
                { user1: user._id },
                { user2: user._id }
            ]
        });

        if (!match) {
            return res.status(404).json({ error: 'Match not found' });
        }

        // Determine which user is requesting
        const isUser1 = match.user1.toString() === user._id.toString();

        if (isUser1) {
            match.user1RevealRequested = true;
        } else {
            match.user2RevealRequested = true;
        }

        // Check if both have requested
        if (match.user1RevealRequested && match.user2RevealRequested) {
            match.identityRevealed = true;

            // Update both users
            await User.updateMany(
                { _id: { $in: [match.user1, match.user2] } },
                { identityRevealed: true }
            );
        }

        await match.save();

        res.json({
            success: true,
            requested: true,
            bothAgreed: match.identityRevealed,
            message: match.identityRevealed
                ? 'Both of you agreed! Identities revealed!'
                : 'Request sent! Waiting for your match to agree.'
        });
    } catch (error) {
        res.status(500).json({ error: 'Server error', message: error.message });
    }
});

// Get revealed identity (if both agreed)
router.get('/:uniqueId/revealed-identity', async (req, res) => {
    try {
        const user = await User.findOne({ uniqueId: req.params.uniqueId });

        if (!user || !user.matchedWith) {
            return res.status(404).json({ error: 'No match found' });
        }

        const match = await Match.findOne({
            $or: [
                { user1: user._id },
                { user2: user._id }
            ]
        });

        if (!match || !match.identityRevealed) {
            return res.json({
                success: true,
                revealed: false,
                message: 'Identity not yet revealed'
            });
        }

        const matchedUser = await User.findById(user.matchedWith)
            .select('realName instagram email phone');

        res.json({
            success: true,
            revealed: true,
            identity: {
                realName: matchedUser.realName,
                instagram: matchedUser.instagram,
                email: matchedUser.email,
                phone: matchedUser.phone
            }
        });
    } catch (error) {
        res.status(500).json({ error: 'Server error', message: error.message });
    }
});

export default router;
