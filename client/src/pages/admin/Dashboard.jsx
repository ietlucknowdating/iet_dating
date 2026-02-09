import { useState, useEffect } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
    FaChartBar, FaUsers, FaHeart, FaCog, FaBell, FaSignOutAlt,
    FaMale, FaFemale, FaUserFriends, FaClock, FaEdit
} from 'react-icons/fa';
import axios from 'axios';
import toast from 'react-hot-toast';

const AdminLayout = ({ children, title }) => {
    const navigate = useNavigate();
    const location = useLocation();

    const navItems = [
        { path: '/admin', icon: FaChartBar, label: 'Dashboard' },
        { path: '/admin/users', icon: FaUsers, label: 'Users' },
        { path: '/admin/matches', icon: FaHeart, label: 'Matches' },
        { path: '/admin/settings', icon: FaCog, label: 'Settings' },
        { path: '/admin/notifications', icon: FaBell, label: 'Notifications' },
    ];

    const handleLogout = () => {
        localStorage.removeItem('adminToken');
        navigate('/');
    };

    return (
        <div className="min-h-screen bg-gray-100 flex">
            {/* Sidebar */}
            <div className="w-64 bg-white shadow-lg hidden md:block">
                <div className="p-6 border-b">
                    <h1 className="text-xl font-bold text-primary-pink font-poppins">
                        💕 Admin Panel
                    </h1>
                </div>
                <nav className="p-4 space-y-2">
                    {navItems.map((item) => (
                        <Link
                            key={item.path}
                            to={item.path}
                            className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${location.pathname === item.path
                                    ? 'bg-primary-light text-primary-pink'
                                    : 'text-gray-600 hover:bg-gray-100'
                                }`}
                        >
                            <item.icon />
                            <span className="font-medium">{item.label}</span>
                        </Link>
                    ))}
                    <button
                        onClick={handleLogout}
                        className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-600 hover:bg-red-50 hover:text-red-500 w-full transition-colors"
                    >
                        <FaSignOutAlt />
                        <span className="font-medium">Logout</span>
                    </button>
                </nav>
            </div>

            {/* Mobile Bottom Nav */}
            <div className="fixed bottom-0 left-0 right-0 bg-white shadow-lg border-t md:hidden z-50">
                <div className="flex justify-around py-2">
                    {navItems.slice(0, 4).map((item) => (
                        <Link
                            key={item.path}
                            to={item.path}
                            className={`flex flex-col items-center p-2 ${location.pathname === item.path ? 'text-primary-pink' : 'text-gray-400'
                                }`}
                        >
                            <item.icon className="text-xl" />
                            <span className="text-xs mt-1">{item.label}</span>
                        </Link>
                    ))}
                </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 pb-20 md:pb-0">
                <header className="bg-white shadow-sm px-6 py-4">
                    <h2 className="text-xl font-semibold text-gray-800">{title}</h2>
                </header>
                <main className="p-6">
                    {children}
                </main>
            </div>
        </div>
    );
};

const StatCard = ({ icon: Icon, label, value, color, subtext }) => (
    <motion.div
        className="bg-white rounded-2xl shadow-md p-6"
        whileHover={{ y: -2 }}
    >
        <div className="flex items-center gap-4">
            <div className={`w-14 h-14 rounded-xl flex items-center justify-center ${color}`}>
                <Icon className="text-2xl text-white" />
            </div>
            <div>
                <p className="text-sm text-gray-500">{label}</p>
                <p className="text-2xl font-bold text-gray-800">{value}</p>
                {subtext && <p className="text-xs text-green-500">{subtext}</p>}
            </div>
        </div>
    </motion.div>
);

const Dashboard = () => {
    const navigate = useNavigate();
    const [stats, setStats] = useState(null);
    const [recentUsers, setRecentUsers] = useState([]);
    const [settings, setSettings] = useState({});
    const [loading, setLoading] = useState(true);
    const [counterValue, setCounterValue] = useState('');
    const [counterMode, setCounterMode] = useState('actual');
    const [revealDate, setRevealDate] = useState('');
    const [revealTime, setRevealTime] = useState('');

    useEffect(() => {
        const token = localStorage.getItem('adminToken');
        if (!token) {
            navigate('/register');
            return;
        }
        fetchDashboard();
    }, [navigate]);

    const fetchDashboard = async () => {
        try {
            const token = localStorage.getItem('adminToken');
            const res = await axios.get('/api/admin/dashboard', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setStats(res.data.stats);
            setRecentUsers(res.data.recentUsers);
            setSettings(res.data.settings);
            setCounterMode(res.data.settings.displayCounter?.mode || 'actual');
            setCounterValue(res.data.settings.displayCounter?.customValue || 0);
            setRevealDate(res.data.settings.revealDate?.date || '2025-02-12');
            setRevealTime(res.data.settings.revealDate?.time || '12:00');
        } catch (error) {
            if (error.response?.status === 401) {
                localStorage.removeItem('adminToken');
                navigate('/register');
            }
            toast.error('Failed to load dashboard');
        } finally {
            setLoading(false);
        }
    };

    const updateCounter = async () => {
        try {
            const token = localStorage.getItem('adminToken');
            await axios.put('/api/admin/counter', {
                mode: counterMode,
                customValue: parseInt(counterValue) || 0
            }, { headers: { Authorization: `Bearer ${token}` } });
            toast.success('Counter updated!');
        } catch {
            toast.error('Failed to update counter');
        }
    };

    const updateRevealDate = async () => {
        try {
            const token = localStorage.getItem('adminToken');
            await axios.put('/api/admin/reveal-date', {
                date: revealDate,
                time: revealTime
            }, { headers: { Authorization: `Bearer ${token}` } });
            toast.success('Reveal date updated!');
        } catch {
            toast.error('Failed to update date');
        }
    };

    const revealNow = async () => {
        if (!confirm('Are you sure you want to reveal matches NOW?')) return;
        try {
            const token = localStorage.getItem('adminToken');
            await axios.post('/api/admin/reveal-now', {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            toast.success('Matches revealed!');
            fetchDashboard();
        } catch {
            toast.error('Failed to reveal matches');
        }
    };

    if (loading) {
        return (
            <AdminLayout title="Dashboard">
                <div className="flex items-center justify-center h-64">
                    <div className="spinner" />
                </div>
            </AdminLayout>
        );
    }

    return (
        <AdminLayout title="Dashboard">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                <StatCard
                    icon={FaUsers}
                    label="Total Users"
                    value={stats?.totalUsers || 0}
                    color="bg-blue-500"
                />
                <StatCard
                    icon={FaMale}
                    label="Male Users"
                    value={stats?.maleUsers || 0}
                    color="bg-indigo-500"
                />
                <StatCard
                    icon={FaFemale}
                    label="Female Users"
                    value={stats?.femaleUsers || 0}
                    color="bg-pink-500"
                />
                <StatCard
                    icon={FaHeart}
                    label="Matches"
                    value={stats?.totalMatches || 0}
                    color="bg-red-500"
                />
            </div>

            <div className="grid lg:grid-cols-2 gap-6 mb-8">
                {/* Counter Control */}
                <div className="bg-white rounded-2xl shadow-md p-6">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                        <FaChartBar className="text-primary-pink" /> Display Counter Control
                    </h3>
                    <p className="text-sm text-gray-500 mb-4">
                        Actual Users: <strong>{stats?.totalUsers}</strong>
                    </p>
                    <div className="space-y-4">
                        <div className="flex gap-2">
                            {['actual', 'custom'].map((mode) => (
                                <button
                                    key={mode}
                                    onClick={() => setCounterMode(mode)}
                                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${counterMode === mode
                                            ? 'bg-primary-pink text-white'
                                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                        }`}
                                >
                                    {mode === 'actual' ? 'Actual Count' : 'Custom Count'}
                                </button>
                            ))}
                        </div>
                        {counterMode === 'custom' && (
                            <input
                                type="number"
                                value={counterValue}
                                onChange={(e) => setCounterValue(e.target.value)}
                                className="input-field"
                                placeholder="Enter display count..."
                            />
                        )}
                        <button
                            onClick={updateCounter}
                            className="w-full py-2 bg-primary-pink text-white rounded-lg font-medium hover:bg-primary-deep transition-colors"
                        >
                            Update Counter
                        </button>
                    </div>
                </div>

                {/* Reveal Date Control */}
                <div className="bg-white rounded-2xl shadow-md p-6">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                        <FaClock className="text-primary-pink" /> Match Reveal Date
                    </h3>
                    <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm text-gray-600 mb-1">Date</label>
                                <input
                                    type="date"
                                    value={revealDate}
                                    onChange={(e) => setRevealDate(e.target.value)}
                                    className="input-field"
                                />
                            </div>
                            <div>
                                <label className="block text-sm text-gray-600 mb-1">Time</label>
                                <input
                                    type="time"
                                    value={revealTime}
                                    onChange={(e) => setRevealTime(e.target.value)}
                                    className="input-field"
                                />
                            </div>
                        </div>
                        <div className="flex gap-2">
                            <button
                                onClick={updateRevealDate}
                                className="flex-1 py-2 bg-primary-pink text-white rounded-lg font-medium hover:bg-primary-deep transition-colors"
                            >
                                Update Date
                            </button>
                            <button
                                onClick={revealNow}
                                className="px-4 py-2 bg-green-500 text-white rounded-lg font-medium hover:bg-green-600 transition-colors"
                            >
                                🚀 Reveal NOW
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Recent Registrations */}
            <div className="bg-white rounded-2xl shadow-md p-6">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-gray-800">Recent Registrations</h3>
                    <Link to="/admin/users" className="text-primary-pink text-sm hover:underline">
                        View All →
                    </Link>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="text-left text-sm text-gray-500 border-b">
                                <th className="pb-3">ID</th>
                                <th className="pb-3">Nickname</th>
                                <th className="pb-3">Gender</th>
                                <th className="pb-3">Branch</th>
                                <th className="pb-3">Time</th>
                            </tr>
                        </thead>
                        <tbody>
                            {recentUsers.map((user) => (
                                <tr key={user._id} className="border-b last:border-b-0 hover:bg-gray-50">
                                    <td className="py-3 text-sm font-mono text-gray-600">#{user.uniqueId?.slice(-4)}</td>
                                    <td className="py-3 font-medium">{user.nickname}</td>
                                    <td className="py-3">
                                        <span className={`text-xs px-2 py-1 rounded-full ${user.gender === 'male' ? 'bg-blue-100 text-blue-600' :
                                                user.gender === 'female' ? 'bg-pink-100 text-pink-600' :
                                                    'bg-gray-100 text-gray-600'
                                            }`}>
                                            {user.gender}
                                        </span>
                                    </td>
                                    <td className="py-3 text-sm text-gray-600">{user.branch || '-'}</td>
                                    <td className="py-3 text-sm text-gray-400">
                                        {new Date(user.createdAt).toLocaleString()}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </AdminLayout>
    );
};

export default Dashboard;
