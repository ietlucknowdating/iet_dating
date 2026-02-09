import express from 'express';
import Support from '../models/Support.js';

const router = express.Router();

// Submit a support ticket
router.post('/', async (req, res) => {
    try {
        const { email, subject, message } = req.body;

        if (!email || !message) {
            return res.status(400).json({
                error: 'Missing required fields',
                message: 'Email and message are required'
            });
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({
                error: 'Invalid email',
                message: 'Please provide a valid email address'
            });
        }

        const ticket = await Support.create({
            email,
            subject: subject || 'General Support',
            message
        });

        res.status(201).json({
            success: true,
            message: 'Support ticket submitted successfully. We will respond to your email.',
            ticketId: ticket._id
        });
    } catch (error) {
        console.error('Support ticket error:', error);
        res.status(500).json({ error: 'Server error', message: error.message });
    }
});

export default router;
