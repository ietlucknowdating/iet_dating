import mongoose from 'mongoose';

const SupportSchema = new mongoose.Schema({
    email: {
        type: String,
        required: true,
        trim: true
    },
    subject: {
        type: String,
        default: 'General Support',
        trim: true
    },
    message: {
        type: String,
        required: true,
        trim: true,
        minlength: 10
    },
    status: {
        type: String,
        enum: ['pending', 'in-progress', 'resolved', 'closed'],
        default: 'pending'
    },
    response: {
        type: String,
        default: null
    },
    respondedAt: {
        type: Date,
        default: null
    }
}, {
    timestamps: true
});

// Index for faster queries
SupportSchema.index({ email: 1, createdAt: -1 });
SupportSchema.index({ status: 1 });

const Support = mongoose.model('Support', SupportSchema);

export default Support;
