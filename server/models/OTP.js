import mongoose from 'mongoose';

const OTPSchema = new mongoose.Schema({
    email: {
        type: String,
        required: true
    },
    otp: {
        type: String,
        required: true
    },
    createdAt: {
        type: Date,
        default: Date.now,
        expires: 300 // Auto-delete after 5 minutes
    },
    attempts: {
        type: Number,
        default: 0
    }
});

const OTP = mongoose.model('OTP', OTPSchema);

export default OTP;
