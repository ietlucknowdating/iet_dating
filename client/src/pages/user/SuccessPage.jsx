import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaCheckCircle, FaHeart, FaCopy, FaShareAlt, FaEye, FaEyeSlash } from 'react-icons/fa';
import toast from 'react-hot-toast';

const SuccessPage = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const [showKey, setShowKey] = useState(false);
    const [confettiPieces, setConfettiPieces] = useState([]);

    const uniqueId = location.state?.uniqueId;

    useEffect(() => {
        if (!uniqueId) {
            navigate('/');
            return;
        }

        // Generate confetti
        const pieces = Array.from({ length: 50 }, (_, i) => ({
            id: i,
            left: Math.random() * 100,
            delay: Math.random() * 0.5,
            duration: 2 + Math.random() * 2,
            color: ['#ec4899', '#f43f5e', '#fb7185'][Math.floor(Math.random() * 3)]
        }));
        setConfettiPieces(pieces);
    }, [uniqueId, navigate]);

    const copyToClipboard = () => {
        navigator.clipboard.writeText(uniqueId);
        toast.success('Secret Key copied! 📋');
    };

    const shareText = `I just joined IET Love Connect! 💕 Find your perfect match this Valentine's season. Join now: ${window.location.origin}`;

    const handleShare = async () => {
        if (navigator.share) {
            try {
                await navigator.share({
                    title: 'IET Love Connect',
                    text: shareText,
                    url: window.location.origin
                });
            } catch (err) {
                console.log('Share cancelled');
            }
        } else {
            navigator.clipboard.writeText(shareText);
            toast.success('Share link copied!');
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-pink-50 via-rose-50 to-pink-100 relative overflow-hidden">
            {/* Confetti Animation */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
                {confettiPieces.map((piece) => (
                    <motion.div
                        key={piece.id}
                        className="absolute w-3 h-3 rounded-full"
                        style={{
                            left: `${piece.left}%`,
                            top: -20,
                            backgroundColor: piece.color
                        }}
                        initial={{ y: -20, opacity: 1, rotate: 0 }}
                        animate={{
                            y: window.innerHeight + 20,
                            opacity: 0,
                            rotate: 360
                        }}
                        transition={{
                            duration: piece.duration,
                            delay: piece.delay,
                            ease: 'linear'
                        }}
                    />
                ))}
            </div>

            <div className="max-w-md mx-auto px-4 py-10 relative z-10">
                {/* Success Animation */}
                <motion.div
                    className="text-center mb-8"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', duration: 0.6 }}
                >
                    <motion.div
                        className="inline-block mb-4"
                        animate={{ rotate: [0, 10, -10, 0] }}
                        transition={{ duration: 0.5, delay: 0.3 }}
                    >
                        <FaCheckCircle className="text-8xl text-green-500 drop-shadow-lg" />
                    </motion.div>

                    <motion.h1
                        className="text-3xl font-bold font-poppins text-gray-800 mb-2"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4 }}
                    >
                        You're All Set! 🎉
                    </motion.h1>

                    <motion.p
                        className="text-gray-600"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.5 }}
                    >
                        <p className="text-sm mt-2 opacity-90">Your perfect match will be revealed! 💕</p>
                    </motion.p>
                </motion.div>

                {/* Secret Key Card REPLACED with Email Instruction */}
                <motion.div
                    className="bg-white rounded-3xl shadow-xl p-6 mb-6"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6 }}
                >
                    <div className="bg-gradient-to-r from-primary-pink to-primary-rose rounded-2xl p-6 text-white mb-4">
                        <div className="flex items-center justify-between mb-3">
                            <h2 className="text-lg font-bold font-poppins">📧 Check Your Email</h2>
                        </div>

                        <div className="bg-white/10 backdrop-blur rounded-xl p-4 mb-3">
                            <p className="text-sm font-medium text-center">
                                We've sent your <strong>Login Credentials</strong> to your email.
                            </p>
                            <p className="text-xs text-center mt-2 opacity-90">
                                (Check Spam folder if not found)
                            </p>
                        </div>
                    </div>

                    {/* Warning */}
                    <div className="bg-blue-50 border-2 border-blue-200 rounded-xl p-4">
                        <p className="text-sm font-semibold text-blue-800 mb-2">ℹ️ WHAT TO DO NEXT?</p>
                        <ul className="text-xs text-blue-700 space-y-1">
                            <li>✓ Keep your credentials safe</li>
                            <li>✓ On 12th Feb, come back here</li>
                            <li>✓ Click "Reveal" and login to see your match!</li>
                        </ul>
                    </div>
                </motion.div>

                {/* Next Steps */}
                <motion.div
                    className="bg-white rounded-2xl shadow-lg p-6 mb-6"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.7 }}
                >
                    <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                        <FaHeart className="text-primary-pink" />
                        What Happens Next?
                    </h3>

                    <div className="space-y-3 text-sm text-gray-600">
                        <div className="flex gap-3">
                            <span className="flex-shrink-0 w-6 h-6 bg-primary-light text-primary-pink rounded-full flex items-center justify-center font-bold text-xs">1</span>
                            <p>Our algorithm is working to find your perfect match! 💻</p>
                        </div>
                        <div className="flex gap-3">
                            <span className="flex-shrink-0 w-6 h-6 bg-primary-light text-primary-pink rounded-full flex items-center justify-center font-bold text-xs">2</span>
                            <p>On <strong>12th February 2026 (12:00 PM)</strong>, matches will be revealed</p>
                        </div>
                        <div className="flex gap-3">
                            <span className="flex-shrink-0 w-6 h-6 bg-primary-light text-primary-pink rounded-full flex items-center justify-center font-bold text-xs">3</span>
                            <p>Use your <strong>Credentials</strong> to reveal your match and start chatting! 💬</p>
                        </div>
                    </div>
                </motion.div>

                {/* Share Section */}
                <motion.div
                    className="bg-gradient-to-r from-primary-pink to-primary-rose rounded-2xl shadow-lg p-6 mb-6 text-white"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.8 }}
                >
                    <h3 className="font-bold mb-3 text-center">
                        💕 Spread the Love - Share with Friends!
                    </h3>
                    <p className="text-sm text-white/90 text-center mb-4">
                        The more people join, the better the matches!
                    </p>
                    <button
                        onClick={handleShare}
                        className="w-full py-3 bg-white text-primary-pink font-semibold rounded-xl flex items-center justify-center gap-2 hover:bg-gray-50 transition-colors"
                    >
                        <FaShareAlt /> Share with Friends
                    </button>
                </motion.div>

                {/* CTA */}
                <motion.div
                    className="text-center"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.9 }}
                >
                    <button
                        onClick={() => navigate('/')}
                        className="text-gray-500 text-sm hover:text-gray-700 font-medium"
                    >
                        ← Back to Home
                    </button>
                </motion.div>
            </div>
        </div>
    );
};

export default SuccessPage;
