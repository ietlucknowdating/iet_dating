import express from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Match from '../models/Match.js';
import Settings, { initializeSettings } from '../models/Settings.js';

import { runMatchingAlgorithm } from '../services/matchingService.js';
import { sendMatchNotification } from '../services/emailService.js';

const router = express.Router();

// Admin auth middleware
const adminAuth = (req, res, next) => {
    try {
        const token = req.headers.authorization?.split(' ')[1];
        if (!token) {
            return res.status(401).json({ error: 'No token provided' });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        if (decoded.role !== 'admin') {
            return res.status(403).json({ error: 'Not authorized' });
        }

        req.admin = decoded;
        next();
    } catch (error) {
        res.status(401).json({ error: 'Invalid token' });
    }
};

// Initialize settings on first call
router.use(async (req, res, next) => {
    await initializeSettings();
    next();
});

// Get dashboard stats
router.get('/dashboard', adminAuth, async (req, res) => {
    try {
        const [totalUsers, maleUsers, femaleUsers, otherUsers, matches, settings] = await Promise.all([
            User.countDocuments({ isVerified: true }),
            User.countDocuments({ isVerified: true, gender: 'male' }),
            User.countDocuments({ isVerified: true, gender: 'female' }),
            User.countDocuments({ isVerified: true, gender: 'other' }),
            Match.countDocuments(),
            Settings.find()
        ]);

        const recentUsers = await User.find({ isVerified: true })
            .sort({ createdAt: -1 })
            .limit(10)
            .select('uniqueId nickname gender branch createdAt');

        const settingsObj = {};
        settings.forEach(s => { settingsObj[s.key] = s.value; });

        res.json({
            success: true,
            stats: {
                totalUsers,
                maleUsers,
                femaleUsers,
                otherUsers,
                totalMatches: matches,
                unmatchedUsers: totalUsers - (matches * 2)
            },
            recentUsers,
            settings: settingsObj
        });
    } catch (error) {
        res.status(500).json({ error: 'Server error', message: error.message });
    }
});

// Get all users (paginated)
router.get('/users', adminAuth, async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const skip = (page - 1) * limit;

        const filter = { isVerified: true };

        if (req.query.gender) filter.gender = req.query.gender;
        if (req.query.branch) filter.branch = req.query.branch;
        if (req.query.year) filter.year = req.query.year;
        if (req.query.search) {
            filter.nickname = { $regex: req.query.search, $options: 'i' };
        }

        const [users, total] = await Promise.all([
            User.find(filter)
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .populate('matchedWith', 'nickname uniqueId'),
            User.countDocuments(filter)
        ]);

        res.json({
            success: true,
            users,
            pagination: {
                page,
                limit,
                total,
                pages: Math.ceil(total / limit)
            }
        });
    } catch (error) {
        res.status(500).json({ error: 'Server error', message: error.message });
    }
});

// Get single user details
router.get('/users/:id', adminAuth, async (req, res) => {
    try {
        const user = await User.findById(req.params.id)
            .populate('matchedWith', 'nickname uniqueId bio');

        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        res.json({ success: true, user });
    } catch (error) {
        res.status(500).json({ error: 'Server error', message: error.message });
    }
});

// Delete user
router.delete('/users/:id', adminAuth, async (req, res) => {
    try {
        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        // Remove from any matches
        await Match.deleteMany({
            $or: [{ user1: user._id }, { user2: user._id }]
        });

        // If matched, update the other user
        if (user.matchedWith) {
            await User.findByIdAndUpdate(user.matchedWith, {
                matchedWith: null,
                matchScore: 0
            });
        }

        await User.findByIdAndDelete(req.params.id);

        res.json({ success: true, message: 'User deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: 'Server error', message: error.message });
    }
});

// Update display counter
router.put('/counter', adminAuth, async (req, res) => {
    try {
        const { mode, customValue, boost } = req.body;

        await Settings.setSetting('displayCounter', {
            mode: mode || 'actual',
            customValue: customValue || 0,
            boost: boost || 0
        });

        res.json({ success: true, message: 'Counter updated' });
    } catch (error) {
        res.status(500).json({ error: 'Server error', message: error.message });
    }
});

// Update reveal date
router.put('/reveal-date', adminAuth, async (req, res) => {
    try {
        const { date, time } = req.body;

        await Settings.setSetting('revealDate', { date, time });

        res.json({ success: true, message: 'Reveal date updated' });
    } catch (error) {
        res.status(500).json({ error: 'Server error', message: error.message });
    }
});

// Reveal matches now
router.post('/reveal-now', adminAuth, async (req, res) => {
    try {
        // Set reveal date to now
        const now = new Date();
        await Settings.setSetting('revealDate', {
            date: now.toISOString().split('T')[0],
            time: now.toTimeString().slice(0, 5)
        });

        // Mark all matches as revealed
        await Match.updateMany({}, { isRevealed: true, chatEnabled: true });

        res.json({ success: true, message: 'Matches revealed!' });
    } catch (error) {
        res.status(500).json({ error: 'Server error', message: error.message });
    }
});

// Run matching algorithm
router.post('/matches/run', adminAuth, async (req, res) => {
    try {
        const result = await runMatchingAlgorithm();

        await Settings.setSetting('matchesGenerated', true);

        res.json({
            success: true,
            message: 'Matching complete!',
            ...result
        });
    } catch (error) {
        res.status(500).json({ error: 'Matching failed', message: error.message });
    }
});

// Get all matches
router.get('/matches', adminAuth, async (req, res) => {
    try {
        const matches = await Match.find()
            .populate('user1', 'nickname uniqueId gender branch')
            .populate('user2', 'nickname uniqueId gender branch')
            .sort({ matchScore: -1 });

        res.json({ success: true, matches });
    } catch (error) {
        res.status(500).json({ error: 'Server error', message: error.message });
    }
});

// Create manual match
router.post('/matches/manual', adminAuth, async (req, res) => {
    try {
        const { user1Id, user2Id } = req.body;

        const [user1, user2] = await Promise.all([
            User.findById(user1Id),
            User.findById(user2Id)
        ]);

        if (!user1 || !user2) {
            return res.status(404).json({ error: 'One or both users not found' });
        }

        // Create match
        const match = await Match.create({
            user1: user1._id,
            user2: user2._id,
            matchScore: 100 // Manual match = perfect score
        });

        // Update users
        await User.findByIdAndUpdate(user1Id, { matchedWith: user2._id, matchScore: 100 });
        await User.findByIdAndUpdate(user2Id, { matchedWith: user1._id, matchScore: 100 });

        res.json({ success: true, message: 'Manual match created', match });
    } catch (error) {
        res.status(500).json({ error: 'Server error', message: error.message });
    }
});

// Delete match
router.delete('/matches/:id', adminAuth, async (req, res) => {
    try {
        const match = await Match.findById(req.params.id);

        if (!match) {
            return res.status(404).json({ error: 'Match not found' });
        }

        // Update users
        await User.updateMany(
            { _id: { $in: [match.user1, match.user2] } },
            { matchedWith: null, matchScore: 0 }
        );

        await Match.findByIdAndDelete(req.params.id);

        res.json({ success: true, message: 'Match deleted' });
    } catch (error) {
        res.status(500).json({ error: 'Server error', message: error.message });
    }
});

// Update settings
router.put('/settings', adminAuth, async (req, res) => {
    try {
        const { key, value } = req.body;

        await Settings.setSetting(key, value);

        res.json({ success: true, message: 'Setting updated' });
    } catch (error) {
        res.status(500).json({ error: 'Server error', message: error.message });
    }
});

// Get all settings
router.get('/settings', adminAuth, async (req, res) => {
    try {
        const settings = await Settings.find();
        const settingsObj = {};
        settings.forEach(s => { settingsObj[s.key] = s.value; });

        res.json({ success: true, settings: settingsObj });
    } catch (error) {
        res.status(500).json({ error: 'Server error', message: error.message });
    }
});

// Send notifications
router.post('/notifications', adminAuth, async (req, res) => {
    try {
        const { target, type, userIds } = req.body;
        console.log('📧 Notification request:', { target, userIds });

        let users;
        if (target === 'specific') {
            if (!userIds || !Array.isArray(userIds)) {
                return res.status(400).json({ error: 'userIds array is required for specific target' });
            }
            users = await User.find({ _id: { $in: userIds } })
                .populate('matchedWith', 'nickname email');
            console.log('📧 Found specific users:', users.map(u => ({ nickname: u.nickname, email: u.email, hasMatch: !!u.matchedWith })));
        } else if (target === 'matched') {
            users = await User.find({ matchedWith: { $ne: null }, email: { $ne: null } })
                .populate('matchedWith', 'nickname email');
        } else if (target === 'unmatched') {
            users = await User.find({ matchedWith: null, email: { $ne: null } });
        } else {
            users = await User.find({ email: { $ne: null } })
                .populate('matchedWith', 'nickname email');
        }

        console.log(`📧 Processing ${users.length} users for notifications`);

        let sent = 0;
        let failed = 0;
        let skipped = 0;
        const details = [];

        for (const user of users) {
            try {
                if (!user.email) {
                    console.log(`📧 Skipping ${user.nickname}: No email`);
                    skipped++;
                    details.push({ user: user.nickname, status: 'skipped', reason: 'no email' });
                    continue;
                }

                if (!user.matchedWith) {
                    console.log(`📧 Skipping ${user.nickname}: No match`);
                    skipped++;
                    details.push({ user: user.nickname, status: 'skipped', reason: 'no match' });
                    continue;
                }

                console.log(`📧 Sending to ${user.nickname} (${user.email}) about match with ${user.matchedWith.nickname}`);
                const success = await sendMatchNotification(user, user.matchedWith);

                if (success) {
                    sent++;
                    details.push({ user: user.nickname, status: 'sent' });
                } else {
                    failed++;
                    details.push({ user: user.nickname, status: 'failed', reason: 'email service error' });
                }
            } catch (err) {
                console.error(`📧 Error for ${user.nickname}:`, err.message);
                failed++;
                details.push({ user: user.nickname, status: 'failed', reason: err.message });
            }
        }

        console.log(`📧 Notification complete: ${sent} sent, ${failed} failed, ${skipped} skipped`);

        res.json({
            success: true,
            message: 'Notifications processed',
            sent,
            failed,
            skipped,
            details
        });
    } catch (error) {
        console.error('📧 Notification error:', error);
        res.status(500).json({ error: 'Server error', message: error.message });
    }
});

// Get email logs
router.get('/notifications/logs', adminAuth, async (req, res) => {
    try {
        const logs = await User.aggregate([
            { $unwind: '$emailLogs' },
            { $sort: { 'emailLogs.timestamp': -1 } },
            { $limit: 50 },
            {
                $project: {
                    recipientEmail: '$email',
                    recipientId: '$_id',
                    subject: '$emailLogs.subject',
                    status: '$emailLogs.status',
                    error: '$emailLogs.error',
                    metadata: '$emailLogs.metadata',
                    createdAt: '$emailLogs.timestamp'
                }
            }
        ]);
        res.json({ success: true, logs });
    } catch (error) {
        res.status(500).json({ error: 'Server error', message: error.message });
    }
});

export default router;
