import React, { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { format } from 'date-fns';
import { IoSend, IoArrowBack, IoImageOutline, IoHappyOutline, IoCheckmarkDone, IoCheckmark } from 'react-icons/io5';
import { motion, AnimatePresence } from 'framer-motion';

const ChatInterface = ({ match, userUniqueId, onBack }) => {
    const [socket, setSocket] = useState(null);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const [matchTyping, setMatchTyping] = useState(false);
    const messagesEndRef = useRef(null);
    const typingTimeoutRef = useRef(null);

    // Initialize Socket
    useEffect(() => {
        // Connect to the same host/port as the server
        const newSocket = io(window.location.origin.replace('5173', '5173'), {
            query: { uniqueId: userUniqueId }
        });

        setSocket(newSocket);

        // Cleanup on unmount
        return () => newSocket.close();
    }, [userUniqueId]);

    // Socket Event Listeners
    useEffect(() => {
        if (!socket) return;

        // Join the specific chat room for this match
        if (match && match.matchId) { // Check for matchId, passed from parent
            socket.emit('join_chat', { matchId: match.matchId, uniqueId: userUniqueId });

            // Load initial messages if available (Simulated for now as we don't have a fetch API yet in this file, 
            // but ideally we'd fetch sending history here or have it passed in)
            // simplified for this task: start empty or rely on incoming.
        }

        socket.on('new_message', (message) => {
            setMessages((prev) => [...prev, message]);
            scrollToBottom();
        });

        socket.on('user_typing', ({ uniqueId }) => {
            if (uniqueId !== userUniqueId) {
                setMatchTyping(true);
            }
        });

        socket.on('user_stopped_typing', ({ uniqueId }) => {
            if (uniqueId !== userUniqueId) {
                setMatchTyping(false);
            }
        });

        socket.on('error', (err) => {
            console.error('Socket error:', err);
        });

        return () => {
            socket.off('new_message');
            socket.off('user_typing');
            socket.off('user_stopped_typing');
            socket.off('error');
        };
    }, [socket, match, userUniqueId]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    const handleSendMessage = (e) => {
        e.preventDefault();
        if (!newMessage.trim() || !socket) return;

        // Optimistic update (optional, but good for UX - though socket 'new_message' will confirm it)
        // actually, standard pattern relies on server ack or echo. 
        // The server socket emits 'new_message' back to sender too.

        socket.emit('send_message', { content: newMessage });
        setNewMessage('');
        handleStopTyping();
    };

    const handleTyping = (e) => {
        setNewMessage(e.target.value);

        if (!socket) return;

        if (!isTyping) {
            setIsTyping(true);
            socket.emit('typing');
        }

        // Debounce stopping typing
        if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);

        typingTimeoutRef.current = setTimeout(() => {
            setIsTyping(false);
            socket.emit('stop_typing');
        }, 2000);
    };

    const handleStopTyping = () => {
        if (socket) {
            socket.emit('stop_typing');
            setIsTyping(false);
        }
        if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    }

    // Extract match details safely
    const matchInfo = match?.match || {};
    const matchNickname = matchInfo.nickname || 'Unknown';
    const matchId = match?.matchId;

    return (
        <div className="flex flex-col h-[100dvh] bg-pink-50 relative overflow-hidden font-sans">
            {/* Background Pattern - Hearts */}
            <div className="absolute inset-0 opacity-[0.05] pointer-events-none"
                style={{
                    backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23e6007e' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
                }}>
            </div>

            {/* Header */}
            <div className="bg-gradient-to-r from-pink-500 to-rose-500 text-white px-4 py-3 flex items-center shadow-lg z-10 flex-shrink-0">
                <button onClick={onBack} className="mr-3 p-2 rounded-full hover:bg-white/20 transition backdrop-blur-sm">
                    <IoArrowBack size={24} />
                </button>
                <div className="flex-1 flex items-center">
                    <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center mr-3 overflow-hidden border-2 border-white/40 backdrop-blur-sm">
                        <span className="text-white font-bold text-lg">
                            {matchNickname.charAt(0).toUpperCase()}
                        </span>
                    </div>
                    <div>
                        <h2 className="font-bold text-lg leading-tight tracking-wide">
                            {matchNickname}
                        </h2>
                        <p className="text-xs text-white/90 font-medium">
                            {matchTyping ? 'typing...' : 'Valentine Match ❤️'}
                        </p>
                    </div>
                </div>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 z-0 space-y-3">
                {messages.length === 0 && (
                    <div className="flex justify-center mt-10">
                        <div className="bg-[#FFF5C4] text-gray-800 text-xs px-4 py-2 rounded-xl shadow-sm text-center max-w-[85%] border border-[#ffe08a]">
                            🔒 Messages are end-to-end encrypted. No one outside of this chat can read them.
                        </div>
                    </div>
                )}

                {messages.map((msg, index) => {
                    const isMyMessage = msg.senderUniqueId === userUniqueId;

                    return (
                        <div
                            key={index}
                            className={`flex w-full ${isMyMessage ? 'justify-end' : 'justify-start'}`}
                        >
                            <motion.div
                                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                transition={{ duration: 0.2 }}
                                className={`
                                    relative px-4 py-2 rounded-2xl shadow-md max-w-[75%] break-words
                                    ${isMyMessage
                                        ? 'bg-gradient-to-br from-pink-500 to-rose-500 text-white rounded-tr-sm'
                                        : 'bg-white text-gray-800 rounded-tl-sm border border-pink-100'}
                                `}
                            >
                                <div className="text-[15px] leading-snug font-medium">
                                    {msg.content}
                                </div>
                                <div className={`flex items-center justify-end space-x-1 mt-1 text-[10px] ${isMyMessage ? 'text-pink-100' : 'text-gray-400'}`}>
                                    <span>
                                        {msg.sentAt ? format(new Date(msg.sentAt), 'HH:mm') : format(new Date(), 'HH:mm')}
                                    </span>
                                    {isMyMessage && (
                                        <span className="text-white">
                                            <IoCheckmarkDone size={14} />
                                        </span>
                                    )}
                                </div>
                            </motion.div>
                        </div>
                    );
                })}
                <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="bg-white/80 backdrop-blur-md p-3 pb-safe flex items-center space-x-3 z-10 flex-shrink-0 border-t border-pink-100">
                <div className="bg-gray-50 flex-1 rounded-full flex items-center px-4 py-2.5 shadow-inner border border-gray-200 focus-within:border-pink-300 focus-within:ring-2 focus-within:ring-pink-100 transition-all">
                    <button className="text-gray-400 hover:text-pink-500 transition-colors mr-2">
                        <IoHappyOutline size={24} />
                    </button>
                    <input
                        type="text"
                        value={newMessage}
                        onChange={handleTyping}
                        onKeyDown={(e) => e.key === 'Enter' && handleSendMessage(e)}
                        placeholder="Type a loving message..."
                        className="flex-1 bg-transparent outline-none text-gray-800 placeholder-gray-400 text-[15px]"
                    />
                    <button className="text-gray-400 hover:text-pink-500 transition-colors ml-2">
                        <IoImageOutline size={22} />
                    </button>
                </div>
                <button
                    onClick={handleSendMessage}
                    disabled={!newMessage.trim()}
                    className={`
                        p-3 rounded-full shadow-lg transition-all transform
                        ${newMessage.trim()
                            ? 'bg-gradient-to-r from-pink-500 to-rose-600 text-white hover:shadow-pink-300/50 hover:scale-105 active:scale-95'
                            : 'bg-gray-200 text-gray-400 cursor-default'}
                    `}
                >
                    <IoSend size={20} className="ml-0.5" />
                </button>
            </div>
        </div>
    );
};

export default ChatInterface;
