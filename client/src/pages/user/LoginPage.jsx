import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaUser, FaLock, FaArrowLeft } from 'react-icons/fa';
import axios from 'axios';

const LoginPage = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        username: '',
        password: ''
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
        setError(''); // Clear error when user types
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const response = await axios.post('/api/auth/login', formData);

            if (response.data.success) {
                // Store token in localStorage
                localStorage.setItem('token', response.data.token);
                localStorage.setItem('userUniqueId', response.data.user.uniqueId);

                // Navigate to reveal page or chat
                if (response.data.user.hasMatch) {
                    navigate('/reveal');
                } else {
                    navigate('/welcome');
                }
            }
        } catch (err) {
            if (err.response) {
                setError(err.response.data.message || 'Login failed. Please try again.');
            } else {
                setError('Network error. Please check your connection.');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-pink-50 via-rose-50 to-pink-100 flex items-center justify-center px-4">
            <div className="max-w-md w-full">
                {/* Back Button */}
                <motion.button
                    onClick={() => navigate('/welcome')}
                    className="mb-6 flex items-center gap-2 text-gray-600 hover:text-primary-pink transition-colors"
                    whileHover={{ x: -5 }}
                >
                    <FaArrowLeft /> Back to Home
                </motion.button>

                {/* Login Card */}
                <motion.div
                    className="bg-white rounded-3xl shadow-xl p-8"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                >
                    {/* Header */}
                    <div className="text-center mb-8">
                        <motion.div
                            className="inline-block mb-4"
                            animate={{ scale: [1, 1.1, 1] }}
                            transition={{ duration: 2, repeat: Infinity }}
                        >
                            <span className="text-5xl">💖</span>
                        </motion.div>
                        <h1 className="text-3xl font-bold font-poppins text-gray-800 mb-2">
                            Welcome Back!
                        </h1>
                        <p className="text-gray-600">
                            Login with your credentials sent via email
                        </p>
                    </div>

                    {/* Error Message */}
                    {error && (
                        <motion.div
                            className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm"
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                        >
                            <p className="font-medium">⚠️ {error}</p>
                        </motion.div>
                    )}

                    {/* Login Form */}
                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Username Field */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Username
                            </label>
                            <div className="relative">
                                <FaUser className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
                                <input
                                    type="text"
                                    name="username"
                                    value={formData.username}
                                    onChange={handleInputChange}
                                    placeholder="Enter your username"
                                    className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-pink focus:border-transparent transition-all"
                                    required
                                />
                            </div>
                            <p className="mt-1 text-xs text-gray-500">
                                Format: IETUser_XXXXXX (check your email)
                            </p>
                        </div>

                        {/* Password Field */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Password
                            </label>
                            <div className="relative">
                                <FaLock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
                                <input
                                    type="password"
                                    name="password"
                                    value={formData.password}
                                    onChange={handleInputChange}
                                    placeholder="Enter your password"
                                    className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-pink focus:border-transparent transition-all"
                                    required
                                />
                            </div>
                            <p className="mt-1 text-xs text-gray-500">
                                12-character password sent to your email
                            </p>
                        </div>

                        {/* Submit Button */}
                        <motion.button
                            type="submit"
                            disabled={loading}
                            className="w-full py-4 bg-gradient-to-r from-primary-pink to-primary-rose text-white font-bold text-lg rounded-full shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                            whileHover={{ scale: loading ? 1 : 1.02 }}
                            whileTap={{ scale: loading ? 1 : 0.98 }}
                        >
                            {loading ? (
                                <span className="flex items-center justify-center gap-2">
                                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                    </svg>
                                    Logging in...
                                </span>
                            ) : (
                                '🔓 Login to Your Account'
                            )}
                        </motion.button>
                    </form>

                    {/* Help Text */}
                    <div className="mt-6 space-y-3">
                        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                            <p className="text-sm text-blue-700">
                                <strong>📧 Can't find your credentials?</strong><br />
                                Check your email (including spam folder) for the email titled
                                "Your Login Credentials - IET Valentine 2025"
                            </p>
                        </div>

                        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4">
                            <p className="text-sm text-yellow-700">
                                <strong>🔒 Login Not Available Yet?</strong><br />
                                Login is only available after reveal day (12th February 2026)
                            </p>
                        </div>
                    </div>

                    {/* Registration Link */}
                    <div className="mt-8 text-center">
                        <p className="text-gray-600 text-sm">
                            Don't have an account?{' '}
                            <button
                                onClick={() => navigate('/register')}
                                className="text-primary-pink font-semibold hover:underline"
                            >
                                Register Now
                            </button>
                        </p>
                    </div>
                </motion.div>

                {/* Footer */}
                <footer className="text-center mt-8">
                    <p className="text-gray-500 text-sm">
                        Made with ❤️ for IET Lucknow
                    </p>
                </footer>
            </div>
        </div>
    );
};

export default LoginPage;
