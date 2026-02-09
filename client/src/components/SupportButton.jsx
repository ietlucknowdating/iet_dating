import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaQuestionCircle, FaTimes, FaPaperPlane, FaHeadset } from 'react-icons/fa';
import axios from 'axios';
import toast from 'react-hot-toast';

const SupportButton = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [formData, setFormData] = useState({ email: '', subject: '', message: '' });
    const [sending, setSending] = useState(false);
    const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

    useEffect(() => {
        const handleResize = () => setIsMobile(window.innerWidth < 768);
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.email || !formData.message) {
            toast.error('Please fill in all required fields');
            return;
        }

        setSending(true);
        try {
            await axios.post('/api/support', formData);
            toast.success('Support ticket submitted! We\'ll respond to your email.');
            setFormData({ email: '', subject: '', message: '' });
            setIsOpen(false);
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to submit ticket');
        } finally {
            setSending(false);
        }
    };

    // Animation variants based on device
    const modalVariants = isMobile ? {
        hidden: { y: '100%', opacity: 1 },
        visible: { y: 0, opacity: 1 },
        exit: { y: '100%', opacity: 1 }
    } : {
        hidden: { opacity: 0, scale: 0.9, y: 20, x: '-50%' },
        visible: { opacity: 1, scale: 1, y: '-50%', x: '-50%' },
        exit: { opacity: 0, scale: 0.9, y: 20, x: '-50%' }
    };

    return (
        <>
            {/* Floating Button */}
            <motion.button
                onClick={() => setIsOpen(true)}
                className="fixed bottom-6 right-6 z-[40] bg-white text-primary-pink p-4 rounded-full shadow-xl hover:shadow-2xl border border-pink-100 transition-all transform hover:scale-110 active:scale-95 group"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                title="Need Help?"
            >
                <FaHeadset className="text-2xl group-hover:rotate-12 transition-transform" />
                <span className="absolute right-0 top-0 w-3 h-3 bg-red-500 rounded-full border-2 border-white"></span>
            </motion.button>

            {/* Modal / Bottom Sheet */}
            <AnimatePresence>
                {isOpen && (
                    <>
                        {/* Backdrop */}
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="fixed inset-0 bg-black/60 z-[50] backdrop-blur-sm"
                            onClick={() => setIsOpen(false)}
                        />

                        {/* Modal Content */}
                        <motion.div
                            variants={modalVariants}
                            initial="hidden"
                            animate="visible"
                            exit="exit"
                            transition={{ type: "spring", damping: 25, stiffness: 300 }}
                            className={`fixed z-[51] bg-white shadow-2xl overflow-hidden
                                ${isMobile
                                    ? 'bottom-0 left-0 right-0 rounded-t-3xl max-h-[90dvh]'
                                    : 'left-1/2 top-1/2 w-full max-w-md rounded-3xl'
                                }`}
                        >
                            {/* Drag Handle for Mobile */}
                            {isMobile && (
                                <div className="w-full flex justify-center pt-3 pb-1" onClick={() => setIsOpen(false)}>
                                    <div className="w-12 h-1.5 bg-gray-300 rounded-full"></div>
                                </div>
                            )}

                            {/* Header */}
                            <div className="px-6 py-4 flex justify-between items-center border-b border-gray-100">
                                <div>
                                    <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                                        <span className="text-2xl">👋</span> Help & Support
                                    </h2>
                                    <p className="text-gray-500 text-sm">We're here to help you</p>
                                </div>
                                <button
                                    onClick={() => setIsOpen(false)}
                                    className="p-2 bg-gray-100 rounded-full text-gray-500 hover:bg-gray-200 transition-colors"
                                >
                                    <FaTimes />
                                </button>
                            </div>

                            {/* Form */}
                            <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto max-h-[70vh]">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                                        Email Address
                                    </label>
                                    <input
                                        type="email"
                                        value={formData.email}
                                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                        placeholder="your@email.com"
                                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-primary-pink focus:border-primary-pink outline-none transition-all bg-gray-50 focus:bg-white"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                                        Topic
                                    </label>
                                    <select
                                        value={formData.subject}
                                        onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-primary-pink focus:border-primary-pink outline-none transition-all bg-gray-50 focus:bg-white"
                                    >
                                        <option value="">Select a topic...</option>
                                        <option value="Match Issue">Issue with my match</option>
                                        <option value="Account Help">Account help</option>
                                        <option value="Technical Issue">Technical issue</option>
                                        <option value="Feedback">Feedback / Suggestion</option>
                                        <option value="Other">Other</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                                        Message
                                    </label>
                                    <textarea
                                        value={formData.message}
                                        onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                                        placeholder="How can we help you?"
                                        rows={4}
                                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-primary-pink focus:border-primary-pink outline-none transition-all resize-none bg-gray-50 focus:bg-white"
                                        required
                                        minLength={10}
                                    />
                                </div>

                                <button
                                    type="submit"
                                    disabled={sending}
                                    className="w-full py-4 bg-gradient-to-r from-primary-pink to-primary-rose text-white rounded-xl font-bold text-lg shadow-lg shadow-pink-200 hover:shadow-xl transition-all flex items-center justify-center gap-2 disabled:opacity-70"
                                >
                                    {sending ? 'Sending...' : (
                                        <>
                                            <FaPaperPlane /> Send Message
                                        </>
                                    )}
                                </button>
                            </form>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </>
    );
};

export default SupportButton;

