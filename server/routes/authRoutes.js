import express from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import OTP from '../models/OTP.js';
import User from '../models/User.js';
import { sendOTPEmail, sendCredentialsEmail } from '../services/emailService.js';

const router = express.Router();

const ADMIN_SECRET_EMAIL = process.env.ADMIN_SECRET_EMAIL || 'ietdating2026.2025@gmail.com';

// Helper function to generate secure password
const generateSecurePassword = () => {
    const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const lowercase = 'abcdefghijklmnopqrstuvwxyz';
    const numbers = '0123456789';
    const special = '!@#$%^&*';
    const all = uppercase + lowercase + numbers + special;

    let password = '';
    // Ensure at least one of each type
    password += uppercase[Math.floor(Math.random() * uppercase.length)];
    password += lowercase[Math.floor(Math.random() * lowercase.length)];
    password += numbers[Math.floor(Math.random() * numbers.length)];
    password += special[Math.floor(Math.random() * special.length)];

    // Fill rest randomly (total 12 chars)
    for (let i = 4; i < 12; i++) {
        password += all[Math.floor(Math.random() * all.length)];
    }

    // Shuffle the password
    return password.split('').sort(() => Math.random() - 0.5).join('');
};

// Check if email is admin (secret backdoor)
router.post('/check-admin', async (req, res) => {
    try {
        const { email } = req.body;

        if (email === ADMIN_SECRET_EMAIL) {
            const adminToken = jwt.sign(
                { role: 'admin', email },
                process.env.JWT_SECRET,
                { expiresIn: '24h' }
            );

            return res.json({
                success: true,
                isAdmin: true,
                token: adminToken,
                redirect: '/admin'
            });
        }

        res.json({
            success: true,
            isAdmin: false,
            message: 'Proceed with OTP verification'
        });
    } catch (error) {
        res.status(500).json({ error: 'Server error', message: error.message });
    }
});

// Send OTP to college email
router.post('/send-otp', async (req, res) => {
    try {
        const { email } = req.body;

        // Validate college email domain
        if (!email.endsWith('@ietlucknow.ac.in') && email !== ADMIN_SECRET_EMAIL) {
            return res.status(400).json({
                error: 'Invalid email',
                message: 'Please use your IET Lucknow college email (@ietlucknow.ac.in)'
            });
        }

        // Generate 6-digit OTP
        const otp = Math.floor(100000 + Math.random() * 900000).toString();

        // Delete existing OTPs for this email
        await OTP.deleteMany({ email });

        // Save new OTP
        await OTP.create({ email, otp });

        // Send OTP via email
        await sendOTPEmail(email, otp);

        res.json({
            success: true,
            message: 'OTP sent successfully!'
        });
    } catch (error) {
        console.error('Send OTP Error:', error);
        res.status(500).json({ error: 'Failed to send OTP', message: error.message });
    }
});

// Verify OTP
router.post('/verify-otp', async (req, res) => {
    try {
        const { email, otp } = req.body;

        const otpRecord = await OTP.findOne({ email });

        if (!otpRecord) {
            return res.status(400).json({
                error: 'OTP expired',
                message: 'OTP has expired. Please request a new one.'
            });
        }

        if (otpRecord.attempts >= 3) {
            await OTP.deleteOne({ email });
            return res.status(400).json({
                error: 'Too many attempts',
                message: 'Too many incorrect attempts. Please request a new OTP.'
            });
        }

        if (otpRecord.otp !== otp) {
            otpRecord.attempts += 1;
            await otpRecord.save();
            return res.status(400).json({
                error: 'Invalid OTP',
                message: `Incorrect OTP. ${3 - otpRecord.attempts} attempts remaining.`
            });
        }

        // OTP verified - delete it
        await OTP.deleteOne({ email });

        res.json({
            success: true,
            message: 'Email verified successfully!'
        });
    } catch (error) {
        res.status(500).json({ error: 'Verification failed', message: error.message });
    }
});

// Register new user
router.post('/register', async (req, res) => {
    try {
        const {
            emailVerifyId, // The verified college email
            nickname,
            gender,
            interestedIn,
            bio,
            realName,
            branch,
            year,
            phone,
            email, // Optional personal email
            instagram
        } = req.body;

        // Basic validations
        if (!emailVerifyId || (!emailVerifyId.endsWith('@ietlucknow.ac.in') && emailVerifyId !== ADMIN_SECRET_EMAIL)) {
            return res.status(400).json({
                error: 'Invalid verify email',
                message: 'A valid IET Lucknow email ID is required.'
            });
        }

        // Validate required fields
        if (!nickname || !gender || !interestedIn || !bio) {
            return res.status(400).json({
                error: 'Missing fields',
                message: 'Please fill all required fields.'
            });
        }

        // Check for existing user by EmailVerifyId (Shadow User)
        let user = await User.findOne({ emailVerifyId });

        // If no user found by emailVerifyId, try finding by email (legacy shadow users)
        // This handles critical transition if shadow user was created with old logic
        if (!user) {
            user = await User.findOne({ email: emailVerifyId });
            if (user) {
                // Convert legacy shadow user
                user.emailVerifyId = emailVerifyId;
                user.email = null; // Clear old email field to be used for personal email
            }
        }

        if (user) {
            // Update existing user (Shadow or Real)
            user.nickname = nickname.trim();
            user.gender = gender;
            user.interestedIn = interestedIn;
            user.bio = bio.trim();
            user.realName = realName?.trim() || null;
            user.branch = branch || null;
            user.year = year || null;
            user.phone = phone || null;
            // email field is now personal email
            user.email = email || null;
            user.instagram = instagram?.trim() || null;
            user.isVerified = true;

            // Add registration log
            if (!user.emailLogs) user.emailLogs = [];
            user.emailLogs.push({
                subject: 'Registration Completed',
                status: 'sent',
                timestamp: new Date(),
                metadata: { type: 'registration_complete' }
            });
        } else {
            // Create new user (Fall back - technically shouldn't happen if OTP flow worked, 
            // but possible if they used external API or something)
            user = new User({
                emailVerifyId,
                nickname: nickname.trim(),
                gender,
                interestedIn,
                bio: bio.trim(),
                realName: realName?.trim() || null,
                branch: branch || null,
                year: year || null,
                phone: phone || null,
                email: email || null,
                instagram: instagram?.trim() || null,
                isVerified: true,
                emailLogs: [{
                    subject: 'Registration Completed',
                    status: 'sent',
                    timestamp: new Date(),
                    metadata: { type: 'registration_complete' }
                }]
            });
        }

        await user.save();

        // Generate login credentials
        const username = `IETUser_${Math.random().toString(36).substr(2, 6).toUpperCase()}`;
        const password = generateSecurePassword();
        // const hashedPassword = await bcrypt.hash(password, 10); // DISABLED AS PER REQUEST

        // Update user with credentials
        user.username = username;
        user.password = password; // Storing plaintext password
        user.credentialsSent = false; // Will be set to true after email is sent
        await user.save();

        // Send credentials email to personal email or college email
        const recipientEmail = email || emailVerifyId;
        const emailResult = await sendCredentialsEmail(recipientEmail, username, password);

        if (emailResult.success) {
            user.credentialsSent = true;
            user.credentialsSentAt = new Date();
            user.emailLogs.push({
                subject: 'Login Credentials',
                status: 'sent',
                timestamp: new Date(),
                metadata: { type: 'credentials', messageId: emailResult.messageId }
            });
            await user.save();
            console.log(`✅ Credentials sent to ${recipientEmail} for user ${username}`);
        } else {
            user.emailLogs.push({
                subject: 'Login Credentials',
                status: 'failed',
                error: emailResult.error,
                timestamp: new Date(),
                metadata: { type: 'credentials' }
            });
            await user.save();
            console.error(`❌ Failed to send credentials to ${recipientEmail}:`, emailResult.error);
        }

        res.json({
            success: true,
            message: 'Registration successful! Check your email for login credentials.',
            uniqueId: user.uniqueId,
            credentialsSent: emailResult.success
        });
    } catch (error) {
        console.error('Registration Error:', error);
        if (error.code === 11000) {
            return res.status(400).json({
                error: 'Already registered',
                message: 'You have already registered.'
            });
        }
        res.status(500).json({ error: 'Registration failed', message: error.message });
    }
});

// Login with username and password
router.post('/login', async (req, res) => {
    try {
        const { username, password } = req.body;

        // Validate input
        if (!username || !password) {
            return res.status(400).json({
                error: 'Missing credentials',
                message: 'Please provide both username and password.'
            });
        }

        // Find user by username
        const user = await User.findOne({ username }).populate('matchedWith', 'nickname bio');

        if (!user) {
            return res.status(401).json({
                error: 'Invalid credentials',
                message: 'Username or password is incorrect.'
            });
        }

        // Verify password (PLAINTEXT COMPARISON)
        // const isPasswordValid = await bcrypt.compare(password, user.password);
        const isPasswordValid = password === user.password;

        if (!isPasswordValid) {
            return res.status(401).json({
                error: 'Invalid credentials',
                message: 'Username or password is incorrect.'
            });
        }

        // Check if reveal day has passed
        const Settings = (await import('../models/Settings.js')).default;
        const revealDateSetting = await Settings.getSetting('revealDate', { date: '2026-02-12', time: '12:00' });

        // Parse reveal date
        const revealDateTime = new Date(`${revealDateSetting.date}T${revealDateSetting.time}:00+05:30`);
        const now = new Date();

        if (now < revealDateTime) {
            return res.status(403).json({
                error: 'Login not available',
                message: `Login will be available on ${revealDateTime.toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                })}`,
                revealDate: revealDateTime.toISOString()
            });
        }

        // Generate JWT token
        const token = jwt.sign(
            {
                userId: user._id,
                username: user.username,
                uniqueId: user.uniqueId,
                role: 'user'
            },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        // Update last active
        user.lastActive = new Date();
        await user.save();

        res.json({
            success: true,
            message: 'Login successful!',
            token,
            user: {
                uniqueId: user.uniqueId,
                username: user.username,
                nickname: user.nickname,
                hasMatch: !!user.matchedWith,
                matchedWith: user.matchedWith ? {
                    nickname: user.matchedWith.nickname,
                    bio: user.matchedWith.bio
                } : null,
                identityRevealed: user.identityRevealed
            }
        });
    } catch (error) {
        console.error('Login Error:', error);
        res.status(500).json({ error: 'Login failed', message: error.message });
    }
});

export default router;
