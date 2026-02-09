import mongoose from 'mongoose';

const MessageSchema = new mongoose.Schema({
    match: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Match',
        required: true
    },
    sender: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    content: {
        type: String,
        required: true,
        maxlength: 1000
    },
    isRead: {
        type: Boolean,
        default: false
    },
    sentAt: {
        type: Date,
        default: Date.now
    }
}, { timestamps: true });

// Index for fetching messages efficiently
MessageSchema.index({ match: 1, sentAt: 1 });

const Message = mongoose.model('Message', MessageSchema);

export default Message;
