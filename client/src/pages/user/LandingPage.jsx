import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaHeart, FaLock, FaComments, FaUsers, FaShieldAlt } from 'react-icons/fa';
import axios from 'axios';
import SupportButton from '../../components/SupportButton';

const CountdownBox = ({ value, label }) => (
    <motion.div
        className="flex flex-col items-center"
        whileHover={{ scale: 1.05 }}
    >
        <div className="w-16 h-16 sm:w-20 sm:h-20 bg-white rounded-xl shadow-lg flex items-center justify-center border-2 border-primary-light">
            <span className="text-2xl sm:text-3xl font-bold text-primary-pink font-poppins">
                {String(value).padStart(2, '0')}
            </span>
        </div>
        <span className="text-xs sm:text-sm text-gray-600 mt-2 font-medium">{label}</span>
    </motion.div>
);

const FeatureCard = ({ icon: Icon, title }) => (
    <motion.div
        className="flex flex-col items-center p-4 bg-white rounded-xl shadow-md min-w-[100px]"
        whileHover={{ y: -5, boxShadow: '0 10px 30px rgba(233, 30, 99, 0.15)' }}
    >
        <Icon className="text-2xl text-primary-pink mb-2" />
        <span className="text-sm font-medium text-gray-700 text-center">{title}</span>
    </motion.div>
);

const LandingPage = () => {
    const navigate = useNavigate();
    const [countdown, setCountdown] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
    const [counter, setCounter] = useState(0);
    const [targetDate, setTargetDate] = useState(null);
    const [isRevealed, setIsRevealed] = useState(false);

    useEffect(() => {
        // Fetch counter
        axios.get('/api/public/counter')
            .then(res => setCounter(res.data.count))
            .catch(() => setCounter(2847));

        // Fetch countdown date and check if revealed
        axios.get('/api/public/countdown')
            .then(res => {
                setTargetDate(new Date(res.data.targetDate));
                if (res.data.isRevealed) {
                    setIsRevealed(true);
                    navigate('/reveal');
                }
            })
            .catch(() => setTargetDate(new Date('2026-02-12T12:00:00+05:30')));
    }, [navigate]);

    useEffect(() => {
        if (!targetDate) return;

        const updateCountdown = () => {
            const now = new Date();
            const diff = targetDate - now;

            if (diff <= 0) {
                setCountdown({ days: 0, hours: 0, minutes: 0, seconds: 0 });
                return;
            }

            setCountdown({
                days: Math.floor(diff / (1000 * 60 * 60 * 24)),
                hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
                minutes: Math.floor((diff / (1000 * 60)) % 60),
                seconds: Math.floor((diff / 1000) % 60)
            });
        };

        updateCountdown();
        const interval = setInterval(updateCountdown, 1000);
        return () => clearInterval(interval);
    }, [targetDate]);

    const features = [
        { icon: FaHeart, title: 'Smart Match' },
        { icon: FaLock, title: '100% Private' },
        { icon: FaComments, title: 'Anonymous Chat' },
        { icon: FaUsers, title: 'Real Connect' }
    ];

    return (
        <div className="min-h-screen bg-gradient-to-br from-pink-50 via-rose-50 to-pink-100">
            {/* Live Counter - Top Right */}
            <motion.div
                className="fixed top-4 right-4 z-50"
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5 }}
            >
                <div className="bg-white rounded-full px-4 py-2 shadow-lg flex items-center gap-2 border border-primary-light">
                    <span className="text-xl">🔥</span>
                    <div className="text-right">
                        <motion.span
                            className="font-bold text-primary-pink text-lg"
                            key={counter}
                            initial={{ scale: 1.2 }}
                            animate={{ scale: 1 }}
                        >
                            {counter.toLocaleString()}
                        </motion.span>
                        <p className="text-xs text-gray-500">Registered</p>
                    </div>
                </div>
            </motion.div>

            <div className="max-w-lg mx-auto px-4 py-2 pt-6 sm:pt-10">
                {/* Hero Section */}
                <motion.div
                    className="text-center mb-4 sm:mb-8"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                >
                    <motion.div
                        className="inline-block mb-2"
                        animate={{ scale: [1, 1.1, 1] }}
                        transition={{ duration: 2, repeat: Infinity }}
                    >
                        <span className="text-5xl">💕</span>
                    </motion.div>

                    <h1 className="text-3xl sm:text-4xl font-bold font-poppins text-gray-800 mb-3">
                        Find Your Valentine
                    </h1>
                    <p className="text-xl font-poppins text-primary-pink mb-2">
                        at IET Campus
                    </p>
                    <p className="text-romantic text-xl text-gray-600 italic">
                        "Let cupid work its magic this season"
                    </p>
                </motion.div>

                {/* Couple Illustration */}
                <motion.div
                    className="flex justify-center mb-10"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.3 }}
                >
                    <div className="w-64 h-48 bg-gradient-to-br from-primary-light to-pink-100 rounded-3xl flex items-center justify-center relative overflow-hidden">
                        <motion.div
                            className="absolute"
                            animate={{ y: [0, -10, 0] }}
                            transition={{ duration: 2, repeat: Infinity }}
                        >
                            <span className="text-8xl">👫</span>
                        </motion.div>
                        {/* Floating mini hearts */}
                        {[...Array(5)].map((_, i) => (
                            <motion.span
                                key={i}
                                className="absolute text-primary-pink text-xl"
                                style={{
                                    left: `${20 + i * 15}%`,
                                    top: `${20 + (i % 3) * 20}%`
                                }}
                                animate={{
                                    y: [0, -20, 0],
                                    opacity: [0.3, 0.8, 0.3]
                                }}
                                transition={{
                                    duration: 2,
                                    repeat: Infinity,
                                    delay: i * 0.3
                                }}
                            >
                                ❤️
                            </motion.span>
                        ))}
                    </div>
                </motion.div>

                {/* Countdown Section */}
                <motion.div
                    className="bg-white rounded-3xl shadow-xl p-6 mb-8"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                >
                    <h2 className="text-center text-lg font-semibold text-gray-700 mb-4">
                        ⏰ MATCHES REVEAL IN ⏰
                    </h2>

                    <div className="flex justify-center gap-3 mb-4">
                        <CountdownBox value={countdown.days} label="DAYS" />
                        <CountdownBox value={countdown.hours} label="HRS" />
                        <CountdownBox value={countdown.minutes} label="MINS" />
                        <CountdownBox value={countdown.seconds} label="SECS" />
                    </div>

                    <p className="text-center text-gray-500 text-sm">
                        📅 12th February 2026, 12:00 PM
                    </p>
                </motion.div>

                {/* CTA Button */}
                <motion.div
                    className="mb-10"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                >
                    <motion.button
                        onClick={() => navigate('/register')}
                        className="w-full py-4 bg-gradient-to-r from-primary-pink to-primary-rose text-white font-bold text-lg rounded-full shadow-lg pulse-cta"
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                    >
                        💝 FIND MY MATCH 💝
                    </motion.button>
                </motion.div>

                {/* Login Button (for already registered users) */}
                <motion.div
                    className="mb-10 text-center"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.55 }}
                >
                    <button
                        onClick={() => navigate('/login')}
                        className="text-primary-pink font-semibold hover:underline text-sm"
                    >
                        Already Registered? Reveal Here 🔑
                    </button>
                </motion.div>

                {/* Trust Banner */}
                <motion.div
                    className="bg-white rounded-2xl shadow-lg p-5 mb-8 border-l-4 border-primary-pink"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6 }}
                >
                    <div className="flex items-center gap-2 mb-3">
                        <FaShieldAlt className="text-primary-pink text-xl" />
                        <h3 className="font-semibold text-gray-800">100% ANONYMOUS & SECURE</h3>
                    </div>

                    <ul className="space-y-2 text-sm text-gray-600">
                        <li className="flex items-center gap-2">
                            <span className="text-green-500">✓</span>
                            Your matched partner revealed personally on 12th Feb
                        </li>
                        <li className="flex items-center gap-2">
                            <span className="text-green-500">✓</span>
                            No one else will EVER know you participated
                        </li>
                        <li className="flex items-center gap-2">
                            <span className="text-green-500">✓</span>
                            Chat anonymously with your match
                        </li>
                        <li className="flex items-center gap-2">
                            <span className="text-green-500">✓</span>
                            Your secret is safe with us! 🤫
                        </li>
                    </ul>
                </motion.div>

                {/* Features */}
                <motion.div
                    className="mb-10"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.7 }}
                >
                    <div className="flex gap-3 overflow-x-auto pb-2 -mx-4 px-4 hide-scrollbar">
                        {features.map((feature, index) => (
                            <FeatureCard key={index} {...feature} />
                        ))}
                    </div>
                </motion.div>

                {/* Footer */}
                <motion.footer
                    className="text-center py-6"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.8 }}
                >
                    <p className="text-gray-500">
                        Made with ❤️ for IET Lucknow
                    </p>
                    <p className="text-sm text-gray-400">© 2026</p>
                </motion.footer>
            </div>

            {/* Support Button */}
            <SupportButton />
        </div>
    );
};

export default LandingPage;
