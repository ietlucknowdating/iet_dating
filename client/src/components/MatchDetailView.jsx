import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaHeart, FaUserSecret, FaKey, FaCommentDots, FaLock, FaEye } from 'react-icons/fa';

const MatchDetailView = ({ match, onStartChat }) => {
    const [revealNickname, setRevealNickname] = useState(false);
    const [revealSecret, setRevealSecret] = useState(false);

    // Dummy secret key if not provided (for demo purposes)
    const secretKey = match.secretKey || "IET_2024_XK9";

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden border border-gray-100"
            >
                {/* Header Image / Avatar Area */}
                <div className="bg-gradient-to-br from-primary-pink to-primary-rose h-48 relative flex items-center justify-center">
                    <div className="w-24 h-24 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center text-5xl shadow-inner border-2 border-white/30">
                        {match.match.gender === 'male' ? '👨' : match.match.gender === 'female' ? '👩' : '🧑'}
                    </div>
                    <div className="absolute bottom-4 right-4 bg-white/90 backdrop-blur px-3 py-1 rounded-full text-xs font-bold text-primary-pink shadow-sm">
                        {match.matchScore}% Match ❤️
                    </div>
                </div>

                {/* Content */}
                <div className="p-6 space-y-6">

                    {/* Bio Section */}
                    <div className="text-center">
                        <h2 className="text-2xl font-bold text-gray-800 mb-2">
                            You matched!
                        </h2>
                        <p className="text-gray-500 italic text-sm">
                            "{match.match.bio || "No bio available... mysterious!"}"
                        </p>
                    </div>

                    {/* Sensitive Data Reveal Cards */}
                    <div className="space-y-3">
                        {/* Nickname Reveal */}
                        <motion.button
                            onClick={() => setRevealNickname(!revealNickname)}
                            className={`w-full p-4 rounded-xl border transition-all duration-300 flex items-center justify-between group ${revealNickname
                                    ? 'bg-pink-50 border-pink-200'
                                    : 'bg-gray-50 border-gray-200 hover:border-pink-200 hover:bg-pink-50/50'
                                }`}
                            whileTap={{ scale: 0.98 }}
                        >
                            <div className="flex items-center gap-3">
                                <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${revealNickname ? 'bg-pink-100 text-pink-500' : 'bg-gray-200 text-gray-400'}`}>
                                    <FaUserSecret className="text-lg" />
                                </div>
                                <div className="text-left">
                                    <p className="text-xs text-gray-500 font-medium">Nickname</p>
                                    <p className={`font-bold transition-all ${revealNickname ? 'text-gray-800' : 'text-gray-400 blur-sm'}`}>
                                        {revealNickname ? match.match.nickname : 'Hidden Name'}
                                    </p>
                                </div>
                            </div>
                            <div className="text-gray-400">
                                {revealNickname ? <FaEye className="text-pink-500" /> : <FaLock />}
                            </div>
                        </motion.button>

                        {/* Secret Key Reveal */}
                        <motion.button
                            onClick={() => setRevealSecret(!revealSecret)}
                            className={`w-full p-4 rounded-xl border transition-all duration-300 flex items-center justify-between group ${revealSecret
                                    ? 'bg-purple-50 border-purple-200'
                                    : 'bg-gray-50 border-gray-200 hover:border-purple-200 hover:bg-purple-50/50'
                                }`}
                            whileTap={{ scale: 0.98 }}
                        >
                            <div className="flex items-center gap-3">
                                <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${revealSecret ? 'bg-purple-100 text-purple-500' : 'bg-gray-200 text-gray-400'}`}>
                                    <FaKey className="text-lg" />
                                </div>
                                <div className="text-left">
                                    <p className="text-xs text-gray-500 font-medium">Secret Key</p>
                                    <p className={`font-bold font-mono transition-all ${revealSecret ? 'text-gray-800' : 'text-gray-400 blur-sm'}`}>
                                        {revealSecret ? secretKey : '•••••••••••'}
                                    </p>
                                </div>
                            </div>
                            <div className="text-gray-400">
                                {revealSecret ? <FaEye className="text-purple-500" /> : <FaLock />}
                            </div>
                        </motion.button>
                    </div>

                    {/* Meta Details */}
                    <div className="grid grid-cols-2 gap-3 text-center text-sm">
                        <div className="bg-gray-50 p-3 rounded-lg">
                            <span className="block text-xs text-gray-400 uppercase tracking-wide">Gender</span>
                            <span className="font-semibold text-gray-700 capitalize">{match.match.gender}</span>
                        </div>
                        <div className="bg-gray-50 p-3 rounded-lg">
                            <span className="block text-xs text-gray-400 uppercase tracking-wide">Looking For</span>
                            <span className="font-semibold text-gray-700 capitalize">{match.match.interestedIn}</span>
                        </div>
                    </div>

                    {/* Action Button */}
                    <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={onStartChat}
                        className="w-full py-4 bg-gradient-to-r from-primary-pink to-primary-rose text-white text-lg font-bold rounded-2xl shadow-lg shadow-pink-200 hover:shadow-xl transition-all flex items-center justify-center gap-2"
                    >
                        <FaCommentDots /> Start Chatting
                    </motion.button>
                </div>
            </motion.div>

            <p className="mt-6 text-gray-400 text-xs text-center max-w-xs">
                Your chats are private and secure. Reveal your identity only when you're ready! 🔒
            </p>
        </div>
    );
};

export default MatchDetailView;
