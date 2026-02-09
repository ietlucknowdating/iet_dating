import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';
import { sendOTPEmail } from './services/emailService.js';

dotenv.config();

const run = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to DB');

        const testEmail = `shadow_test_${Date.now()}@example.com`;

        // 1. Send OTP - Should create Shadow User
        console.log('Sending OTP...');
        await sendOTPEmail(testEmail, '123456');

        // 2. Check for Shadow User
        let user = await User.findOne({ email: testEmail });
        if (user && user.nickname.startsWith('Guest_') && user.emailLogs.length === 1) {
            console.log('SUCCESS: Shadow user created with log.', user.nickname);
        } else {
            console.log('FAILURE: Shadow user not created or log missing.', user);
            return;
        }

        // 3. Simulate Registration (Update)
        console.log('Registering...');
        user.nickname = 'RealUser_' + Date.now();
        user.bio = 'Updated bio';
        user.isVerified = true;
        await user.save();

        // 4. Verify Final State
        const finalUser = await User.findOne({ email: testEmail });
        if (finalUser.nickname.startsWith('RealUser_') && finalUser.isVerified) {
            console.log('SUCCESS: User updated successfully.');
        } else {
            console.log('FAILURE: User update failed.', finalUser);
        }

        // Cleanup
        await User.deleteOne({ _id: user._id });
        console.log('Cleanup done.');

    } catch (err) {
        console.error('Error:', err);
    } finally {
        await mongoose.disconnect();
    }
};

run();
