import Message from '../models/Message.js';
import Match from '../models/Match.js';
import User from '../models/User.js';

export const setupChatSocket = (io) => {
    io.on('connection', (socket) => {
        console.log('🔌 User connected:', socket.id);

        // Join a chat room
        socket.on('join_chat', async ({ matchId, uniqueId }) => {
            try {
                // Verify user is part of this match
                const user = await User.findOne({ uniqueId });
                if (!user) {
                    socket.emit('error', { message: 'User not found' });
                    return;
                }

                const match = await Match.findById(matchId);
                if (!match) {
                    socket.emit('error', { message: 'Match not found' });
                    return;
                }

                const isParticipant =
                    match.user1.toString() === user._id.toString() ||
                    match.user2.toString() === user._id.toString();

                if (!isParticipant) {
                    socket.emit('error', { message: 'Not authorized' });
                    return;
                }

                // Join the room
                socket.join(matchId);
                socket.userId = user._id;
                socket.matchId = matchId;
                socket.uniqueId = uniqueId;

                console.log(`💬 ${user.nickname} joined chat ${matchId}`);

                // Notify the other user
                socket.to(matchId).emit('user_joined', { nickname: user.nickname });
            } catch (error) {
                console.error('Join chat error:', error);
                socket.emit('error', { message: 'Failed to join chat' });
            }
        });

        // Send a message
        socket.on('send_message', async ({ content }) => {
            try {
                if (!socket.matchId || !socket.userId) {
                    socket.emit('error', { message: 'Not in a chat room' });
                    return;
                }

                if (!content || content.trim().length === 0) {
                    return;
                }

                const message = await Message.create({
                    match: socket.matchId,
                    sender: socket.userId,
                    content: content.trim()
                });

                // Broadcast to all in room (including sender)
                io.to(socket.matchId).emit('new_message', {
                    id: message._id,
                    content: message.content,
                    senderId: socket.userId.toString(),
                    senderUniqueId: socket.uniqueId,
                    sentAt: message.sentAt
                });
            } catch (error) {
                console.error('Send message error:', error);
                socket.emit('error', { message: 'Failed to send message' });
            }
        });

        // Typing indicator
        socket.on('typing', () => {
            if (socket.matchId) {
                socket.to(socket.matchId).emit('user_typing', { uniqueId: socket.uniqueId });
            }
        });

        // Stop typing
        socket.on('stop_typing', () => {
            if (socket.matchId) {
                socket.to(socket.matchId).emit('user_stopped_typing', { uniqueId: socket.uniqueId });
            }
        });

        // Mark messages as read
        socket.on('mark_read', async () => {
            try {
                if (!socket.matchId || !socket.userId) return;

                await Message.updateMany(
                    {
                        match: socket.matchId,
                        sender: { $ne: socket.userId },
                        isRead: false
                    },
                    { isRead: true }
                );

                socket.to(socket.matchId).emit('messages_read', { uniqueId: socket.uniqueId });
            } catch (error) {
                console.error('Mark read error:', error);
            }
        });

        // Identity reveal request
        socket.on('request_reveal', async () => {
            try {
                if (!socket.matchId || !socket.userId) return;

                const match = await Match.findById(socket.matchId);
                if (!match) return;

                const isUser1 = match.user1.toString() === socket.userId.toString();

                if (isUser1) {
                    match.user1RevealRequested = true;
                } else {
                    match.user2RevealRequested = true;
                }

                // Check if both requested
                if (match.user1RevealRequested && match.user2RevealRequested) {
                    match.identityRevealed = true;
                    await match.save();

                    // Get both users' details
                    const [user1, user2] = await Promise.all([
                        User.findById(match.user1).select('nickname realName instagram email phone'),
                        User.findById(match.user2).select('nickname realName instagram email phone')
                    ]);

                    io.to(socket.matchId).emit('identity_revealed', {
                        user1: { nickname: user1.nickname, realName: user1.realName, instagram: user1.instagram },
                        user2: { nickname: user2.nickname, realName: user2.realName, instagram: user2.instagram }
                    });
                } else {
                    await match.save();
                    socket.to(socket.matchId).emit('identity_request', {
                        fromUniqueId: socket.uniqueId
                    });
                }
            } catch (error) {
                console.error('Reveal request error:', error);
            }
        });

        // Leave chat
        socket.on('leave_chat', () => {
            if (socket.matchId) {
                socket.leave(socket.matchId);
                socket.to(socket.matchId).emit('user_left');
            }
        });

        // Disconnect
        socket.on('disconnect', () => {
            if (socket.matchId) {
                socket.to(socket.matchId).emit('user_left');
            }
            console.log('🔌 User disconnected:', socket.id);
        });
    });
};
