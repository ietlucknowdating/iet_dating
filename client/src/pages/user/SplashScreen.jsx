import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

const FloatingHeart = ({ delay, size, left }) => (
    <motion.div
        className="absolute text-pink-300 opacity-60"
        style={{ left: `${left}%`, bottom: -20, fontSize: size }}
        initial={{ y: 0, opacity: 0.6 }}
        animate={{
            y: -800,
            opacity: 0,
            rotate: [0, 10, -10, 0]
        }}
        transition={{
            duration: 4 + Math.random() * 2,
            delay: delay,
            ease: "easeOut"
        }}
    >
        ❤️
    </motion.div>
);

const SplashScreen = () => {
    const navigate = useNavigate();
    const [progress, setProgress] = useState(0);
    const [showText, setShowText] = useState(false);
    const [hearts, setHearts] = useState([]);

    useEffect(() => {
        // Generate floating hearts
        const newHearts = Array.from({ length: 15 }, (_, i) => ({
            id: i,
            delay: i * 0.3,
            size: 16 + Math.random() * 24,
            left: Math.random() * 100
        }));
        setHearts(newHearts);

        // Animate progress
        const progressInterval = setInterval(() => {
            setProgress(prev => {
                if (prev >= 100) {
                    clearInterval(progressInterval);
                    return 100;
                }
                return prev + 2;
            });
        }, 60);

        // Show text after heart animation
        const textTimer = setTimeout(() => setShowText(true), 800);

        // Navigate to landing page
        const navTimer = setTimeout(() => {
            navigate('/welcome');
        }, 4000);

        return () => {
            clearInterval(progressInterval);
            clearTimeout(textTimer);
            clearTimeout(navTimer);
        };
    }, [navigate]);

    return (
        <div className="min-h-screen bg-gradient-to-br from-pink-50 via-rose-50 to-pink-100 flex flex-col items-center justify-center relative overflow-hidden">
            {/* Floating Hearts Background */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                {hearts.map(heart => (
                    <FloatingHeart key={heart.id} {...heart} />
                ))}
            </div>

            {/* Main Content */}
            <motion.div
                className="relative z-10 flex flex-col items-center"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.5 }}
            >
                {/* Heart with IET Logo */}
                <motion.div
                    className="relative mb-8"
                    animate={{
                        scale: [1, 1.1, 1],
                    }}
                    transition={{
                        duration: 1.5,
                        repeat: Infinity,
                        ease: "easeInOut"
                    }}
                >
                    {/* Outer glow */}
                    <motion.div
                        className="absolute inset-0 blur-xl bg-pink-400 rounded-full"
                        animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3] }}
                        transition={{ duration: 1.5, repeat: Infinity }}
                    />

                    {/* Heart container */}
                    <div className="relative w-32 h-32 flex items-center justify-center">
                        <motion.svg
                            viewBox="0 0 24 24"
                            className="w-full h-full text-primary-pink drop-shadow-lg"
                            initial={{ pathLength: 0 }}
                            animate={{ pathLength: 1 }}
                            transition={{ duration: 1 }}
                        >
                            <motion.path
                                d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
                                fill="currentColor"
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                transition={{ duration: 0.5, delay: 0.2 }}
                            />
                        </motion.svg>

                        {/* IET Text */}
                        <motion.span
                            className="absolute text-white font-bold text-2xl font-poppins"
                            initial={{ opacity: 0, scale: 0 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: 0.5, duration: 0.3 }}
                        >
                            IET
                        </motion.span>
                    </div>
                </motion.div>

                {/* Text */}
                <AnimatePresence>
                    {showText && (
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            className="text-center"
                        >
                            <h1 className="text-3xl font-poppins font-bold text-gray-800 mb-2">
                                IET Love Connect
                            </h1>
                            <p className="text-romantic text-2xl text-primary-pink">
                                💕 Find Your Valentine 💕
                            </p>
                        </motion.div>
                    )}
                </AnimatePresence>
            </motion.div>

            {/* Progress Bar */}
            <motion.div
                className="absolute bottom-20 left-1/2 -translate-x-1/2 w-64"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
            >
                <div className="h-2 bg-pink-200 rounded-full overflow-hidden">
                    <motion.div
                        className="h-full bg-gradient-to-r from-primary-pink to-primary-rose rounded-full"
                        initial={{ width: 0 }}
                        animate={{ width: `${progress}%` }}
                        transition={{ duration: 0.1 }}
                    />
                </div>
                <div className="flex justify-between mt-2 text-sm text-gray-500">
                    <span>Loading...</span>
                    <span>{progress}%</span>
                </div>
            </motion.div>

            {/* ECG Line Animation */}
            <motion.div
                className="absolute bottom-10 left-0 right-0 flex justify-center"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1 }}
            >
                <motion.svg
                    width="200"
                    height="40"
                    viewBox="0 0 200 40"
                    className="text-primary-pink"
                >
                    <motion.path
                        d="M0,20 L30,20 L40,5 L50,35 L60,10 L70,25 L80,20 L200,20"
                        stroke="currentColor"
                        strokeWidth="2"
                        fill="none"
                        initial={{ pathLength: 0, opacity: 0 }}
                        animate={{ pathLength: 1, opacity: [0, 1, 1, 0] }}
                        transition={{
                            duration: 2,
                            repeat: Infinity,
                            ease: "linear"
                        }}
                    />
                </motion.svg>
            </motion.div>
        </div>
    );
};

export default SplashScreen;
