import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FaArrowLeft, FaArrowRight, FaCheck, FaShieldAlt, FaLock } from 'react-icons/fa';
import axios from 'axios';
import toast from 'react-hot-toast';

const ProgressBar = ({ step }) => (
    <div className="flex items-center justify-center gap-2 mb-6">
        {[1, 2, 3].map((num) => (
            <div key={num} className="flex items-center">
                <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center font-semibold text-sm transition-colors ${num < step
                        ? 'bg-primary-pink text-white'
                        : num === step
                            ? 'bg-primary-pink text-white'
                            : 'bg-gray-200 text-gray-500'
                        }`}
                >
                    {num < step ? <FaCheck /> : num}
                </div>
                {num < 3 && (
                    <div
                        className={`w-12 h-1 mx-1 rounded ${num < step ? 'bg-primary-pink' : 'bg-gray-200'
                            }`}
                    />
                )}
            </div>
        ))}
    </div>
);

const BasicInfoForm = ({ data, setData, onNext }) => {
    const [errors, setErrors] = useState({});

    const validate = () => {
        const newErrors = {};
        if (!data.nickname || data.nickname.length < 3) {
            newErrors.nickname = 'Nickname must be at least 3 characters';
        }
        if (data.nickname && data.nickname.length > 20) {
            newErrors.nickname = 'Nickname must be less than 20 characters';
        }
        if (!data.gender) newErrors.gender = 'Please select your gender';
        if (!data.interestedIn) newErrors.interestedIn = 'Please select your preference';
        if (!data.bio || data.bio.length < 10) {
            newErrors.bio = 'Bio must be at least 10 characters';
        }
        if (data.bio && data.bio.length > 300) {
            newErrors.bio = 'Bio must be less than 300 characters';
        }
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = () => {
        if (validate()) onNext();
    };

    return (
        <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-5"
        >
            <div className="text-center mb-6">
                <h2 className="text-2xl font-bold font-poppins text-gray-800">Tell Us About Yourself 💭</h2>
                <p className="text-gray-500">Required information to find your perfect match</p>
            </div>

            {/* Nickname */}
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                    📝 Nickname <span className="text-primary-pink">*</span>
                </label>
                <input
                    type="text"
                    value={data.nickname || ''}
                    onChange={(e) => setData({ ...data, nickname: e.target.value })}
                    placeholder="Enter a fun nickname..."
                    className={`input-field ${errors.nickname ? 'border-red-400' : ''}`}
                    maxLength={20}
                />
                <p className="text-xs text-gray-500 mt-1">This is how your match will know you</p>
                {errors.nickname && <p className="text-red-500 text-xs mt-1">{errors.nickname}</p>}
            </div>

            {/* Gender */}
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                    👤 I am a... <span className="text-primary-pink">*</span>
                </label>
                <div className="flex gap-3">
                    {[
                        { value: 'male', label: '👨 Male' },
                        { value: 'female', label: '👩 Female' },
                        { value: 'other', label: '🧑 Other' }
                    ].map((option) => (
                        <button
                            key={option.value}
                            type="button"
                            onClick={() => setData({ ...data, gender: option.value })}
                            className={`flex-1 py-3 rounded-xl border-2 font-medium transition-all ${data.gender === option.value
                                ? 'border-primary-pink bg-primary-light text-primary-pink'
                                : 'border-gray-200 hover:border-gray-300'
                                }`}
                        >
                            {option.label}
                        </button>
                    ))}
                </div>
                {errors.gender && <p className="text-red-500 text-xs mt-1">{errors.gender}</p>}
            </div>

            {/* Interested In */}
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                    💕 I'm interested in... <span className="text-primary-pink">*</span>
                </label>
                <div className="flex gap-3">
                    {[
                        { value: 'male', label: '👨 Male' },
                        { value: 'female', label: '👩 Female' },
                        { value: 'both', label: '👥 Both' }
                    ].map((option) => (
                        <button
                            key={option.value}
                            type="button"
                            onClick={() => setData({ ...data, interestedIn: option.value })}
                            className={`flex-1 py-3 rounded-xl border-2 font-medium transition-all ${data.interestedIn === option.value
                                ? 'border-primary-pink bg-primary-light text-primary-pink'
                                : 'border-gray-200 hover:border-gray-300'
                                }`}
                        >
                            {option.label}
                        </button>
                    ))}
                </div>
                {errors.interestedIn && <p className="text-red-500 text-xs mt-1">{errors.interestedIn}</p>}
            </div>

            {/* Bio */}
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                    💬 About Me <span className="text-primary-pink">*</span>
                </label>
                <textarea
                    value={data.bio || ''}
                    onChange={(e) => setData({ ...data, bio: e.target.value })}
                    placeholder="Tell us something interesting... Your hobbies, what you're looking for, a fun fact about yourself!"
                    rows={4}
                    className={`input-field resize-none ${errors.bio ? 'border-red-400' : ''}`}
                    maxLength={300}
                />
                <div className="flex justify-between text-xs mt-1">
                    <span className={errors.bio ? 'text-red-500' : 'text-gray-500'}>
                        {errors.bio || 'Make it interesting!'}
                    </span>
                    <span className={`${(data.bio?.length || 0) < 10 ? 'text-red-500' : 'text-gray-500'}`}>
                        {data.bio?.length || 0}/300
                    </span>
                </div>
            </div>

            <motion.button
                onClick={handleSubmit}
                className="w-full py-4 bg-gradient-to-r from-primary-pink to-primary-rose text-white font-bold rounded-full shadow-lg flex items-center justify-center gap-2"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
            >
                NEXT STEP <FaArrowRight />
            </motion.button>
        </motion.div>
    );
};

const AdditionalInfoForm = ({ data, setData, onNext, onBack }) => {
    const branches = ['CSE R', 'CSE SF', 'CSE AI', 'ECE', 'EE', 'CE', 'CHE', 'ME', 'MBA', 'MCA', 'MTECH', 'PHD'];
    const years = ['1st Year', '2nd Year', '3rd Year', '4th Year', 'Alumni'];

    return (
        <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-5"
        >
            <div className="text-center mb-4">
                <h2 className="text-2xl font-bold font-poppins text-gray-800">Help Us Match You Better 🎯</h2>
                <p className="text-gray-500">Optional but recommended for better matches</p>
            </div>

            {/* Privacy Assurance */}
            <div className="bg-green-50 border border-green-200 rounded-xl p-4">
                <div className="flex items-start gap-2">
                    <FaShieldAlt className="text-green-600 mt-1 flex-shrink-0" />
                    <div className="text-sm">
                        <p className="font-semibold text-green-800">YOUR DATA IS COMPLETELY SAFE</p>
                        <p className="text-green-700 mt-1">
                            Personal details are encrypted. This info helps our algorithm find someone truly compatible for you!
                        </p>
                    </div>
                </div>
            </div>

            {/* Branch & Year (Recommended) */}
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">🎓 Branch</label>
                    <select
                        value={data.branch || ''}
                        onChange={(e) => setData({ ...data, branch: e.target.value })}
                        className="input-field"
                    >
                        <option value="">Select branch...</option>
                        {branches.map((b) => (
                            <option key={b} value={b}>{b}</option>
                        ))}
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">📅 Year</label>
                    <select
                        value={data.year || ''}
                        onChange={(e) => setData({ ...data, year: e.target.value })}
                        className="input-field"
                    >
                        <option value="">Select year...</option>
                        {years.map((y) => (
                            <option key={y} value={y}>{y}</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Optional Details Section */}
            <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
                <button
                    onClick={() => setData({ ...data, showOptional: !data.showOptional })}
                    className="w-full px-4 py-3 bg-gray-50 flex items-center justify-between text-left font-medium text-gray-700 hover:bg-gray-100 transition-colors"
                >
                    <span className="flex items-center gap-2">
                        ✨ Optional Details to Boost Matches
                    </span>
                    <span className="text-xs bg-primary-light text-primary-pink px-2 py-1 rounded-full">
                        {data.showOptional ? 'Hide' : 'Show'}
                    </span>
                </button>

                <AnimatePresence>
                    {(data.showOptional) && (
                        <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="p-4 space-y-4"
                        >
                            {/* Real Name */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    🔒 Real Name
                                </label>
                                <input
                                    type="text"
                                    value={data.realName || ''}
                                    onChange={(e) => setData({ ...data, realName: e.target.value })}
                                    placeholder="Your full name..."
                                    className="input-field"
                                />
                                <p className="text-xs text-gray-500 mt-1">Revealed to match only after mutual consent</p>
                            </div>

                            {/* Phone */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    📱 Phone
                                </label>
                                <div className="flex">
                                    <span className="px-3 py-3 bg-gray-100 border-2 border-r-0 border-gray-200 rounded-l-xl text-gray-500">
                                        +91
                                    </span>
                                    <input
                                        type="tel"
                                        value={data.phone || ''}
                                        onChange={(e) => setData({ ...data, phone: e.target.value.replace(/\D/g, '').slice(0, 10) })}
                                        placeholder="10-digit number..."
                                        className="input-field rounded-l-none flex-1"
                                    />
                                </div>
                                <p className="text-xs text-gray-500 mt-1">For match notification only</p>
                            </div>

                            {/* Email for notifications */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    📧 Personal Email
                                </label>
                                <input
                                    type="email"
                                    value={data.email || ''}
                                    onChange={(e) => setData({ ...data, email: e.target.value })}
                                    placeholder="your.email@example.com"
                                    className="input-field"
                                />
                                <p className="text-xs text-gray-500 mt-1">For match day notification</p>
                            </div>

                            {/* Instagram */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    📸 Instagram
                                </label>
                                <div className="flex">
                                    <span className="px-3 py-3 bg-gray-100 border-2 border-r-0 border-gray-200 rounded-l-xl text-gray-500">
                                        @
                                    </span>
                                    <input
                                        type="text"
                                        value={data.instagram || ''}
                                        onChange={(e) => setData({ ...data, instagram: e.target.value.replace('@', '') })}
                                        placeholder="your_username"
                                        className="input-field rounded-l-none flex-1"
                                    />
                                </div>
                                <p className="text-xs text-gray-500 mt-1">So your match can find you 😉</p>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            <div className="flex gap-3">
                <button
                    onClick={onBack}
                    className="flex-1 py-4 border-2 border-gray-200 text-gray-700 font-semibold rounded-full flex items-center justify-center gap-2 hover:bg-gray-50"
                >
                    <FaArrowLeft /> BACK
                </button>
                <motion.button
                    onClick={onNext}
                    className="flex-1 py-4 bg-gradient-to-r from-primary-pink to-primary-rose text-white font-bold rounded-full shadow-lg flex items-center justify-center gap-2"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                >
                    NEXT STEP <FaArrowRight />
                </motion.button>
            </div>

            <button onClick={onNext} className="w-full text-center text-gray-400 text-sm hover:text-gray-600">
                Skip for now →
            </button>
        </motion.div>
    );
};

const VerificationForm = ({ data, onBack, onComplete }) => {
    const [email, setEmail] = useState('');
    const [otp, setOtp] = useState(['', '', '', '', '', '']);
    const [otpSent, setOtpSent] = useState(false);
    const [loading, setLoading] = useState(false);
    const [countdown, setCountdown] = useState(0);

    const ADMIN_EMAIL = 'ietdating2026.2025@gmail.com';

    const handleSendOTP = async () => {
        if (!email.endsWith('@ietlucknow.ac.in') && email !== ADMIN_EMAIL) {
            toast.error('Please use your IET college email (@ietlucknow.ac.in)');
            return;
        }

        setLoading(true);
        try {
            // Check if admin
            const adminCheck = await axios.post('/api/auth/check-admin', { email });
            if (adminCheck.data.isAdmin) {
                localStorage.setItem('adminToken', adminCheck.data.token);
                Maps('/admin');
                return;
            }

            // Send OTP
            await axios.post('/api/auth/send-otp', { email });
            setOtpSent(true);
            setCountdown(60);
            toast.success('OTP sent to your email!');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to send OTP');
        } finally {
            setLoading(false);
        }
    };

    const handleOtpChange = (index, value) => {
        if (value.length > 1) return;
        const newOtp = [...otp];
        newOtp[index] = value;
        setOtp(newOtp);

        // Auto-focus next input
        if (value && index < 5) {
            document.getElementById(`otp-${index + 1}`)?.focus();
        }
    };

    const handleVerify = async () => {
        const otpString = otp.join('');
        if (otpString.length !== 6) {
            toast.error('Please enter the complete OTP');
            return;
        }

        setLoading(true);
        try {
            // Verify OTP
            const verifyRes = await axios.post('/api/auth/verify-otp', { email, otp: otpString });

            // Register user
            const registerRes = await axios.post('/api/auth/register', {
                emailVerifyId: email,
                ...data
            });

            toast.success('Registration successful! 🎉');
            onComplete(registerRes.data.uniqueId);
        } catch (error) {
            toast.error(error.response?.data?.message || 'Verification failed');
        } finally {
            setLoading(false);
        }
    };

    // Countdown timer
    useEffect(() => {
        if (countdown > 0) {
            const timer = setInterval(() => setCountdown((c) => c - 1), 1000);
            return () => clearInterval(timer);
        }
    }, [countdown]);

    return (
        <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-5"
        >
            <div className="text-center mb-4">
                <h2 className="text-2xl font-bold font-poppins text-gray-800">Verify You're from IET 🎓</h2>
                <p className="text-gray-500">One quick step to confirm you're a genuine IET student</p>
            </div>

            {/* Privacy Assurance */}
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                <div className="flex items-start gap-2">
                    <FaLock className="text-blue-600 mt-1 flex-shrink-0" />
                    <div className="text-sm">
                        <p className="font-semibold text-blue-800">PRIVACY FIRST</p>
                        <ul className="text-blue-700 mt-1 space-y-1">
                            <li>✗ Email will NOT be stored</li>
                            <li>✗ Email will NOT be shared</li>
                            <li>✓ Only used for verification</li>
                        </ul>
                    </div>
                </div>
            </div>

            {!otpSent ? (
                <>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">📧 College Email</label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="yourname@ietlucknow.ac.in"
                            className="input-field"
                        />
                    </div>

                    <motion.button
                        onClick={handleSendOTP}
                        disabled={loading}
                        className="w-full py-4 bg-gradient-to-r from-primary-pink to-primary-rose text-white font-bold rounded-full shadow-lg disabled:opacity-50"
                        whileHover={{ scale: loading ? 1 : 1.02 }}
                        whileTap={{ scale: loading ? 1 : 0.98 }}
                    >
                        {loading ? 'Sending...' : '📩 SEND OTP'}
                    </motion.button>
                </>
            ) : (
                <>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2 text-center">
                            🔢 Enter 6-Digit OTP
                        </label>
                        <div className="flex justify-center gap-2">
                            {otp.map((digit, index) => (
                                <input
                                    key={index}
                                    id={`otp-${index}`}
                                    type="text"
                                    inputMode="numeric"
                                    value={digit}
                                    onChange={(e) => handleOtpChange(index, e.target.value)}
                                    className="w-12 h-14 text-center text-xl font-bold border-2 border-gray-200 rounded-xl focus:border-primary-pink focus:outline-none"
                                    maxLength={1}
                                />
                            ))}
                        </div>
                    </div>

                    <div className="text-center">
                        {countdown > 0 ? (
                            <p className="text-gray-500 text-sm">Resend OTP in {countdown}s</p>
                        ) : (
                            <button
                                onClick={handleSendOTP}
                                className="text-primary-pink text-sm font-medium hover:underline"
                            >
                                Resend OTP
                            </button>
                        )}
                    </div>

                    <motion.button
                        onClick={handleVerify}
                        disabled={loading}
                        className="w-full py-4 bg-gradient-to-r from-primary-pink to-primary-rose text-white font-bold rounded-full shadow-lg disabled:opacity-50"
                        whileHover={{ scale: loading ? 1 : 1.02 }}
                        whileTap={{ scale: loading ? 1 : 0.98 }}
                    >
                        {loading ? 'Verifying...' : '✓ VERIFY & SUBMIT'}
                    </motion.button>
                </>
            )}

            <button
                onClick={onBack}
                className="w-full py-3 text-gray-500 font-medium hover:text-gray-700 flex items-center justify-center gap-2"
            >
                <FaArrowLeft /> Back
            </button>
        </motion.div>
    );
};

const RegistrationFlow = () => {
    const navigate = useNavigate();
    const [step, setStep] = useState(1);
    const [formData, setFormData] = useState({});

    const handleComplete = (uniqueId) => {
        navigate('/success', { state: { uniqueId } });
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-pink-50 via-rose-50 to-pink-100 py-8 px-4">
            <div className="max-w-md mx-auto">
                <ProgressBar step={step} />

                <div className="bg-white rounded-3xl shadow-xl p-6">
                    <AnimatePresence mode="wait">
                        {step === 1 && (
                            <BasicInfoForm
                                key="step1"
                                data={formData}
                                setData={setFormData}
                                onNext={() => setStep(2)}
                            />
                        )}
                        {step === 2 && (
                            <AdditionalInfoForm
                                key="step2"
                                data={formData}
                                setData={setFormData}
                                onNext={() => setStep(3)}
                                onBack={() => setStep(1)}
                            />
                        )}
                        {step === 3 && (
                            <VerificationForm
                                key="step3"
                                data={formData}
                                onBack={() => setStep(2)}
                                onComplete={handleComplete}
                            />
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </div>
    );
};

export default RegistrationFlow;
