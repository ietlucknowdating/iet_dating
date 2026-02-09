import mongoose from 'mongoose';

const MatchSchema = new mongoose.Schema({
    user1: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    user2: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    matchScore: {
        type: Number,
        required: true
    },
    matchedAt: {
        type: Date,
        default: Date.now
    },
    isRevealed: {
        type: Boolean,
        default: false
    },
    revealedAt: {
        type: Date,
        default: null
    },
    chatEnabled: {
        type: Boolean,
        default: false
    },
    identityRevealed: {
        type: Boolean,
        default: false
    },
    user1RevealRequested: {
        type: Boolean,
        default: false
    },
    user2RevealRequested: {
        type: Boolean,
        default: false
    }
}, { timestamps: true });

// Index for faster lookups
MatchSchema.index({ user1: 1, user2: 1 });

const Match = mongoose.model('Match', MatchSchema);

export default Match;
