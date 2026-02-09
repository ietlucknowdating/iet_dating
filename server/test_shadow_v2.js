import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';
import { sendOTPEmail } from './services/emailService.js';

dotenv.config();

const run = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to DB');

        const testEmail = `shadow_test2_${Date.now()}@example.com`;

        console.log('1. Sending OTP to:', testEmail);

        // Mocking transporter to avoid real email sending if possible, but sendOTPEmail uses internal transporter.
        // Assuming environment variables are set for email.

        const result = await sendOTPEmail(testEmail, '123456');
        console.log('Send Result:', result);

        if (!result) {
            console.log('FAILURE: sendOTPEmail returned false');
            return;
        }

        console.log('2. Checking for Shadow User...');
        let user = await User.findOne({ email: testEmail });

        if (user) {
            console.log('User Found:', user.nickname);
            console.log('Logs:', JSON.stringify(user.emailLogs, null, 2));
            if (user.emailLogs.length > 0) {
                console.log('SUCCESS: Log present.');
            } else {
                console.log('FAILURE: Log missing.');
            }
        } else {
            console.log('FAILURE: User not found.');
        }

        // Cleanup
        if (user) await User.deleteOne({ _id: user._id });
        console.log('Cleanup done.');

    } catch (err) {
        console.error('CRITICAL ERROR:', err);
    } finally {
        await mongoose.disconnect();
    }
};

run();
