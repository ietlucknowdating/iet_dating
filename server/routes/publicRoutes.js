import express from 'express';
import User from '../models/User.js';
import Settings from '../models/Settings.js';
import Match from '../models/Match.js';

const router = express.Router();

// Get display counter
router.get('/counter', async (req, res) => {
    try {
        const counterSetting = await Settings.getSetting('displayCounter', {
            mode: 'actual',
            customValue: 0,
            boost: 0
        });

        const actualCount = await User.countDocuments({ isVerified: true });

        let displayCount;
        switch (counterSetting.mode) {
            case 'custom':
                displayCount = counterSetting.customValue;
                break;
            case 'boosted':
                displayCount = actualCount + counterSetting.boost;
                break;
            default:
                displayCount = actualCount;
        }

        res.json({
            success: true,
            count: displayCount
        });
    } catch (error) {
        res.status(500).json({ error: 'Server error', count: 0 });
    }
});

// Get countdown date
router.get('/countdown', async (req, res) => {
    try {
        const revealDate = await Settings.getSetting('revealDate', {
            date: '2026-02-12',
            time: '12:00'
        });

        const targetDate = new Date(`${revealDate.date}T${revealDate.time}:00+05:30`);
        const now = new Date();
        const isRevealed = now >= targetDate;

        res.json({
            success: true,
            targetDate: targetDate.toISOString(),
            date: revealDate.date,
            time: revealDate.time,
            isRevealed
        });
    } catch (error) {
        res.status(500).json({
            error: 'Server error',
            targetDate: new Date('2026-02-12T12:00:00+05:30').toISOString(),
            isRevealed: false
        });
    }
});

// Get app status
router.get('/status', async (req, res) => {
    try {
        const [registrationOpen, chatEnabled, maxRegistrations, matchesGenerated] = await Promise.all([
            Settings.getSetting('registrationOpen', true),
            Settings.getSetting('chatEnabled', true),
            Settings.getSetting('maxRegistrations', 5000),
            Settings.getSetting('matchesGenerated', false)
        ]);

        const currentRegistrations = await User.countDocuments({ isVerified: true });

        res.json({
            success: true,
            registrationOpen: registrationOpen && currentRegistrations < maxRegistrations,
            chatEnabled,
            matchesGenerated,
            spotsLeft: Math.max(0, maxRegistrations - currentRegistrations)
        });
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
});

// Lookup user for reveal page (by nickname or uniqueId)
router.post('/lookup', async (req, res) => {
    try {
        const { query } = req.body;

        if (!query || query.trim().length < 3) {
            return res.status(400).json({
                error: 'Invalid query',
                message: 'Please enter at least 3 characters'
            });
        }

        // Check if matches have been revealed
        const revealDate = await Settings.getSetting('revealDate', {
            date: '2026-02-12',
            time: '12:00'
        });
        const targetDate = new Date(`${revealDate.date}T${revealDate.time}:00+05:30`);
        const now = new Date();

        if (now < targetDate) {
            return res.status(403).json({
                error: 'Not yet revealed',
                message: 'Matches have not been revealed yet. Check back later!'
            });
        }

        // Search by nickname or uniqueId
        const user = await User.findOne({
            $or: [
                { nickname: { $regex: new RegExp(`^${query}$`, 'i') } },
                { uniqueId: query.toUpperCase() }
            ]
        }).populate('matchedWith', 'nickname bio gender');

        if (!user) {
            return res.status(404).json({
                error: 'Not found',
                message: 'No user found with that nickname or secret key'
            });
        }

        // Find the Match document
        let matchId = null;
        if (user.matchedWith) {
            // Find match where this user is either user1 or user2
            const matchDoc = await Match.findOne({
                $or: [{ user1: user._id }, { user2: user._id }]
            });
            if (matchDoc) {
                matchId = matchDoc._id;
            }
        }

        // Return match info
        res.json({
            success: true,
            user: {
                nickname: user.nickname,
                uniqueId: user.uniqueId,
                hasMatch: !!user.matchedWith
            },
            matchId: matchId,
            match: user.matchedWith ? {
                nickname: user.matchedWith.nickname,
                bio: user.matchedWith.bio,
                gender: user.matchedWith.gender,
                matchScore: user.matchScore,
                instagram: user.matchedWith.instagram, // Include for details
                phone: user.matchedWith.phone // Include for details
            } : null
        });
    } catch (error) {
        console.error('Lookup error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

export default router;
