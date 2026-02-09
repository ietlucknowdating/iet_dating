import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema({
    uniqueId: {
        type: String,
        unique: true,
        required: true,
        default: () => `IET2025_${Math.random().toString(36).substr(2, 6).toUpperCase()}`
    },

    // Required fields
    nickname: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        minlength: 3,
        maxlength: 20
    },
    gender: {
        type: String,
        required: true,
        enum: ['male', 'female', 'other']
    },
    interestedIn: {
        type: String,
        required: true,
        enum: ['male', 'female', 'both']
    },
    bio: {
        type: String,
        required: true,
        minlength: 10,
        maxlength: 300
    },

    // Optional fields (encrypted in service layer)
    realName: {
        type: String,
        default: null
    },
    branch: {
        type: String,
        enum: ['CSE R', 'CSE SF', 'CSE AI', 'ECE', 'EE', 'CE', 'CHE', 'ME', 'MBA', 'MCA', 'MTECH', 'PHD', null],
        default: null
    },
    year: {
        type: String,
        enum: ['1st Year', '2nd Year', '3rd Year', '4th Year', 'Alumni', null],
        default: null
    },
    phone: {
        type: String,
        default: null
    },
    emailVerifyId: {
        type: String,
        default: null
    },
    email: {
        type: String,
        default: null
    },
    instagram: {
        type: String,
        default: null
    },

    // Login credentials (auto-generated)
    username: {
        type: String,
        unique: true,
        sparse: true, // Allow null values while maintaining uniqueness for non-null
        default: null
    },
    password: {
        type: String,
        default: null
    },
    credentialsSent: {
        type: Boolean,
        default: false
    },
    credentialsSentAt: {
        type: Date,
        default: null
    },

    // Verification
    isVerified: {
        type: Boolean,
        default: false
    },

    // Matching
    matchedWith: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null
    },
    matchScore: {
        type: Number,
        default: 0
    },
    matchRevealed: {
        type: Boolean,
        default: false
    },

    // Identity reveal consent
    identityRevealRequested: {
        type: Boolean,
        default: false
    },
    identityRevealed: {
        type: Boolean,
        default: false
    },

    // Metadata
    lastActive: {
        type: Date,
        default: Date.now
    },

    // Email Logs
    emailLogs: {
        type: [{
            subject: String,
            status: {
                type: String,
                enum: ['sent', 'failed']
            },
            error: String,
            metadata: mongoose.Schema.Types.Mixed,
            timestamp: {
                type: Date,
                default: Date.now
            }
        }],
        default: []
    }
}, {
    timestamps: true
});



// Index for faster queries
UserSchema.index({ gender: 1, interestedIn: 1, isVerified: 1 });

const User = mongoose.model('User', UserSchema);

export default User;
