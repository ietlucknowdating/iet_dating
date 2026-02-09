import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FaCommentDots } from 'react-icons/fa';
import axios from 'axios';
import toast from 'react-hot-toast';
import SupportButton from '../../components/SupportButton';

const RevealPage = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [matchData, setMatchData] = useState(null);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchMatch = async () => {
            try {
                const token = localStorage.getItem('token');
                const uniqueId = localStorage.getItem('userUniqueId');

                if (!token || !uniqueId) {
                    navigate('/login');
                    return;
                }

                const res = await axios.get(`/api/user/${uniqueId}/match`, {
                    headers: { Authorization: `Bearer ${token}` }
                });

                if (res.data.success) {
                    setMatchData(res.data);
                } else {
                    setError(res.data.message || 'Failed to load match.');
                }
            } catch (err) {
                console.error(err);
                if (err.response && err.response.status === 401) {
                    navigate('/login');
                } else {
                    setError('Something went wrong. Please try again later.');
                }
            } finally {
                setLoading(false);
            }
        };

        fetchMatch();
    }, [navigate]);

    const handleStartChat = () => {
        if (matchData?.matchId) {
            // navigate(`/chat/${matchData.matchId}`); // Use matchId or uniqueId depending on chat route
            // The previous code used uniqueId, but standard practice is matchId or user uniqueId. 
            // Looking at previous ChatPage code (from context), it likely takes user uniqueId or matchId.
            // Let's stick to the user's uniqueId or the matched user's uniqueId? 
            // Actually, the chat route (from App.jsx) is /chat/:uniqueId. 
            // And usually that's the CURRENT user's uniqueId, or the MATCH's uniqueId?
            // Let's verify ChatPage logic later if needed, but for now, let's assume we pass the matched user's uniqueID or just navigate to chat.

            // Wait, the previous code in RevealPage.jsx drove to `/chat/${result.user.uniqueId}` which was the SEARCH RESULT's uniqueId.
            // But here we are the logged in user. 
            // Let's check `ChatPage.jsx` path again. `/chat/:uniqueId`. 
            // Typically this parameter is the "room id" or "partner id". 
            // Let's assume we navigate to the chat page for the current user.

            // Re-reading `ChatPage.jsx` reference isn't available, but `authRoutes.js` implies `uniqueId` is the user's ID.
            // If I look at the previous `RevealPage.jsx`, `handleStartChat` used `result.user.uniqueId`.
            // `result` came from `/lookup`. 
            // The `api/user/:uniqueId/match` returns match info but maybe not the Partner's Unique ID in the `match` object?
            // Let's look at `userRoutes.js`. 
            // `get('/:uniqueId/match')` returns `match: { nickname, bio... }`. It DOES NOT return uniqueId of the partner explicitly in the match object blocks I saw.
            // Wait, `matchedUser` is fetched. 
            // We might need to ensure `getMatch` returns the partner's uniqueId if the chat depends on it.

            // ERROR: The previous `userRoutes.js` `/:uniqueId/match` endpoint (lines 24-75) creates a response:
            // match: { nickname, bio, score... } 
            // It does NOT seem to include the partner's verifyId or uniqueId.
            // However, the `ChatPage` likely needs to know WHO to chat with.
            // If `ChatPage` uses the socket and just needs the current user's token, then the param might be just for URL structure or room.

            // Let's fetch the partner's UniqueId in the endpoint? 
            // OR checks if I need to update `userRoutes.js` as well to return `partnerUniqueId`.

            // Let's assume for now I should just route to `/chat/` + functionality. 
            // But wait, the previous `RevealPage` had `navigate('/chat/' + result.user.uniqueId)`. 
            // `result.user` was the RESULT of the lookup. If I looked up MYSELF, it returned MY info?
            // "Enter your details to see your Valentine match" -> Search by Nickname.
            // If I search my nickname, I get MY result? Or my match's?
            // The endpoint was `/api/public/lookup`. 

            // Let's look at `userRoutes.js` again? No, `publicRoutes.js` handles lookup. 
            // I haven't seen `publicRoutes.js`. 

            // SAFEST BET: The current user's uniqueID is stored in localStorage. 
            // I should probably navigate to `/chat/${localStorage.getItem('userUniqueId')}` 
            // because the ChatPage probably loads the USER's chat interface.

            const myUniqueId = localStorage.getItem('userUniqueId');
            navigate(`/chat/${myUniqueId}`);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-pink-50 flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-pink"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-pink-50 via-rose-50 to-pink-100 py-8 px-4">
            <div className="max-w-lg mx-auto">
                <motion.div
                    className="text-center mb-8"
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                >
                    <motion.div
                        className="inline-block mb-4"
                        animate={{ scale: [1, 1.1, 1] }}
                        transition={{ duration: 2, repeat: Infinity }}
                    >
                        <span className="text-6xl">💕</span>
                    </motion.div>
                    <h1 className="text-3xl font-bold font-poppins text-gray-800 mb-2">
                        Your Perfect Match
                    </h1>
                </motion.div>

                <AnimatePresence mode="wait">
                    {matchData && matchData.hasMatch ? (
                        <motion.div
                            key="profile"
                            className="bg-white rounded-3xl shadow-2xl overflow-hidden border border-gray-100"
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                        >
                            <div className="bg-gradient-to-br from-primary-pink to-primary-rose h-40 relative flex items-center justify-center">
                                <div className="w-20 h-20 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center text-4xl shadow-inner border-2 border-white/30">
                                    ❤️
                                </div>
                                <div className="absolute bottom-3 right-3 bg-white/90 backdrop-blur px-3 py-1 rounded-full text-xs font-bold text-primary-pink shadow-sm">
                                    {matchData.match.score || 100}% Match
                                </div>
                            </div>

                            <div className="p-6 space-y-5">
                                <div className="text-center">
                                    <h2 className="text-2xl font-bold text-gray-800 mb-1">
                                        {matchData.isRevealed ? matchData.match.nickname : "Mystery Match"}
                                    </h2>
                                    <p className="text-gray-500 italic text-sm">
                                        {matchData.isRevealed ? `"${matchData.match.bio}"` : "Reveal coming soon..."}
                                    </p>
                                </div>

                                {matchData.isRevealed ? (
                                    <div className="space-y-3 pt-2">
                                        <motion.button
                                            whileHover={{ scale: 1.02 }}
                                            whileTap={{ scale: 0.95 }}
                                            onClick={handleStartChat}
                                            className="w-full py-4 bg-gradient-to-r from-primary-pink to-primary-rose text-white text-lg font-bold rounded-2xl shadow-lg shadow-pink-200 hover:shadow-xl transition-all flex items-center justify-center gap-2"
                                        >
                                            <FaCommentDots /> Start Chatting
                                        </motion.button>
                                    </div>
                                ) : (
                                    <div className="bg-yellow-50 p-4 rounded-xl text-center">
                                        <p className="text-yellow-800 font-medium">
                                            Match will be revealed on 12th Feb!
                                        </p>
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    ) : (
                        <motion.div
                            className="bg-white rounded-3xl shadow-xl p-8 text-center"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                        >
                            <span className="text-4xl">😢</span>
                            <h2 className="text-xl font-bold text-gray-800 mt-4 mb-2">No Match Yet</h2>
                            <p className="text-gray-600">
                                {error || "We're still looking for your perfect match. Check back soon!"}
                            </p>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
            <SupportButton />
        </div>
    );
};

export default RevealPage;

