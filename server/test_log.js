import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';

dotenv.config();

const run = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to DB');

        const testEmail = `test_${Date.now()}@example.com`;

        // Simulate registration with log
        const user = new User({
            nickname: `Test_${Date.now()}`,
            email: testEmail,
            gender: 'male',
            interestedIn: 'female',
            bio: 'Test bio for verification',
            isVerified: true,
            emailLogs: [{
                subject: 'Test Log',
                status: 'sent',
                timestamp: new Date(),
                metadata: { type: 'test' }
            }]
        });

        await user.save();
        console.log('User created with ID:', user._id);

        // Fetch back
        const savedUser = await User.findById(user._id);
        console.log('Fetched User Email Logs:', JSON.stringify(savedUser.emailLogs, null, 2));

        if (savedUser.emailLogs && savedUser.emailLogs.length > 0) {
            console.log('SUCCESS: Log stored.');
        } else {
            console.log('FAILURE: Log missing.');
        }

        await User.deleteOne({ _id: user._id });
        console.log('Cleanup done.');

    } catch (err) {
        console.error('Error:', err);
    } finally {
        await mongoose.disconnect();
    }
};

run();
