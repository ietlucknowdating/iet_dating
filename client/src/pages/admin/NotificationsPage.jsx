import { useState, useEffect } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { FaChartBar, FaUsers, FaHeart, FaCog, FaBell, FaSignOutAlt, FaPaperPlane, FaSearch, FaHistory, FaCheckCircle, FaTimesCircle } from 'react-icons/fa';
import axios from 'axios';
import toast from 'react-hot-toast';

const NotificationsPage = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [target, setTarget] = useState('all');
    const [sending, setSending] = useState(false);
    const [result, setResult] = useState(null);
    const [emailLogs, setEmailLogs] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const [selectedUser, setSelectedUser] = useState(null);

    const navItems = [
        { path: '/admin', icon: FaChartBar, label: 'Dashboard' },
        { path: '/admin/users', icon: FaUsers, label: 'Users' },
        { path: '/admin/matches', icon: FaHeart, label: 'Matches' },
        { path: '/admin/settings', icon: FaCog, label: 'Settings' },
        { path: '/admin/notifications', icon: FaBell, label: 'Notifications' },
    ];

    useEffect(() => {
        fetchEmailLogs();
    }, []);

    const fetchEmailLogs = async () => {
        try {
            const token = localStorage.getItem('adminToken');
            const res = await axios.get('/api/admin/notifications/logs', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setEmailLogs(res.data.logs);
        } catch (error) {
            console.error('Failed to fetch logs:', error);
        }
    };

    const fetchUsers = async () => {
        try {
            const token = localStorage.getItem('adminToken');
            const res = await axios.get(`/api/admin/users?limit=100`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setSearchResults(res.data.users);
        } catch (error) {
            console.error('Fetch users failed:', error);
            toast.error('Could not load users');
        }
    };

    const searchUsers = async (query) => {
        setSearchQuery(query);
        if (query.length < 2) {
            if (query.length === 0) fetchUsers(); // Re-fetch all if cleared
            return;
        }
        try {
            const token = localStorage.getItem('adminToken');
            const res = await axios.get(`/api/admin/users?search=${query}&limit=10`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setSearchResults(res.data.users);
        } catch (error) {
            console.error('Search failed:', error);
        }
    };

    // Auto-fetch users when selecting "specific" target
    useEffect(() => {
        if (target === 'specific') {
            fetchUsers();
        }
    }, [target]);

    const sendNotifications = async () => {
        if (target === 'specific' && !selectedUser) {
            toast.error('Please select a user first');
            return;
        }

        const confirmMsg = target === 'specific'
            ? `Send notification to ${selectedUser.nickname}?`
            : `Send notifications to ${target} users?`;

        if (!confirm(confirmMsg)) return;

        setSending(true);
        try {
            const token = localStorage.getItem('adminToken');
            const payload = { target };
            if (target === 'specific') {
                payload.userIds = [selectedUser._id];
            }

            const res = await axios.post('/api/admin/notifications', payload, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setResult(res.data);
            const { sent, failed, skipped } = res.data;
            if (sent > 0) {
                toast.success(`✅ ${sent} email(s) sent successfully!`);
            }
            if (skipped > 0) {
                toast(`⚠️ ${skipped} skipped (no email or no match)`, { icon: '⚠️' });
            }
            if (failed > 0) {
                toast.error(`❌ ${failed} failed to send`);
            }
            fetchEmailLogs(); // Refresh logs
        } catch {
            toast.error('Failed to send');
        } finally {
            setSending(false);
        }
    };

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

            {/* Main Content */}
            <div className="flex-1 pb-20 md:pb-0">
                <header className="bg-white shadow-sm px-6 py-4">
                    <h2 className="text-xl font-semibold text-gray-800">Notifications Center</h2>
                </header>
                <main className="p-6 max-w-4xl mx-auto space-y-6">

                    {/* Send Control */}
                    <div className="bg-white rounded-2xl shadow-md p-6">
                        <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                            <FaPaperPlane className="text-primary-pink" /> Send Match Notifications
                        </h3>

                        <div className="space-y-4">
                            {/* Target Selection */}
                            <div className="flex flex-wrap gap-2">
                                {['all', 'matched', 'unmatched', 'specific'].map((t) => (
                                    <button
                                        key={t}
                                        onClick={() => { setTarget(t); setSelectedUser(null); setSearchQuery(''); }}
                                        className={`px-4 py-2 rounded-lg capitalize transition-colors border ${target === t
                                            ? 'bg-primary-pink text-white border-primary-pink'
                                            : 'bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100'
                                            }`}
                                    >
                                        {t} Users
                                    </button>
                                ))}
                            </div>

                            {/* Specific User Search */}
                            {target === 'specific' && (
                                <div className="space-y-2">
                                    <p className="text-sm font-medium text-gray-700">Select User:</p>
                                    <div className="relative">
                                        <FaSearch className="absolute left-3 top-3.5 text-gray-400" />
                                        <input
                                            type="text"
                                            value={searchQuery}
                                            onChange={(e) => searchUsers(e.target.value)}
                                            placeholder="Search by name or email (or see list below)"
                                            className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-pink focus:border-primary-pink outline-none"
                                        />
                                    </div>

                                    {/* User List */}
                                    {!selectedUser && (
                                        <div className="border rounded-xl overflow-hidden shadow-sm max-h-60 overflow-y-auto">
                                            {searchResults.length === 0 ? (
                                                <div className="p-4 text-center text-gray-500 text-sm">No users found</div>
                                            ) : (
                                                searchResults.map(user => (
                                                    <div
                                                        key={user._id}
                                                        onClick={() => { setSelectedUser(user); setSearchResults([]); setSearchQuery(user.nickname); }}
                                                        className="p-3 hover:bg-pink-50 cursor-pointer border-b last:border-b-0 flex justify-between items-center transition-colors"
                                                    >
                                                        <div>
                                                            <p className="font-semibold text-gray-800">{user.nickname}</p>
                                                            <p className="text-xs text-gray-500">{user.email}</p>
                                                        </div>
                                                        <span className="text-xs bg-gray-100 px-2 py-1 rounded-full text-gray-600">{user.gender}</span>
                                                    </div>
                                                ))
                                            )}
                                        </div>
                                    )}

                                    {/* Selected User Badge */}
                                    {selectedUser && (
                                        <div className="flex items-center gap-2 bg-pink-50 border border-pink-100 p-3 rounded-xl text-primary-pink">
                                            <FaCheckCircle />
                                            <span className="font-medium">Selected: {selectedUser.nickname}</span>
                                            <button
                                                onClick={() => { setSelectedUser(null); setSearchQuery(''); }}
                                                className="ml-auto text-sm text-gray-500 hover:text-red-500"
                                            >
                                                Change
                                            </button>
                                        </div>
                                    )}
                                </div>
                            )}

                            <button
                                onClick={sendNotifications}
                                disabled={sending || (target === 'specific' && !selectedUser)}
                                className="w-full py-4 bg-gradient-to-r from-primary-pink to-primary-rose text-white rounded-xl font-bold text-lg shadow-md hover:shadow-lg disabled:opacity-50 disabled:shadow-none transition-all flex items-center justify-center gap-2"
                            >
                                {sending ? 'Sending...' : '🚀 Send Notifications'}
                            </button>

                            {result && (
                                <div className="p-4 bg-green-50 border border-green-100 rounded-xl flex justify-between items-center">
                                    <div>
                                        <p className="font-semibold text-green-800">Processing Complete</p>
                                        <p className="text-green-600 text-sm">Emails Sent: {result.sent}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-red-600 text-sm">Failed: {result.failed}</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Email Logs */}
                    <div className="bg-white rounded-2xl shadow-md overflow-hidden">
                        <div className="p-6 border-b flex justify-between items-center">
                            <h3 className="font-semibold text-gray-800 flex items-center gap-2">
                                <FaHistory className="text-gray-400" /> Recent Email Logs
                            </h3>
                            <button onClick={fetchEmailLogs} className="text-sm text-primary-pink hover:underline">Refresh</button>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-gray-50">
                                    <tr className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                                        <th className="px-6 py-3">Time</th>
                                        <th className="px-6 py-3">Recipient</th>
                                        <th className="px-6 py-3">Subject</th>
                                        <th className="px-6 py-3">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {emailLogs.length === 0 ? (
                                        <tr>
                                            <td colSpan="4" className="px-6 py-8 text-center text-gray-400">
                                                No email logs found
                                            </td>
                                        </tr>
                                    ) : (
                                        emailLogs.map((log) => (
                                            <tr key={log._id} className="hover:bg-gray-50 transition-colors">
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                    {new Date(log.createdAt).toLocaleTimeString()} <span className="text-xs">{new Date(log.createdAt).toLocaleDateString()}</span>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                    {log.recipientEmail}
                                                </td>
                                                <td className="px-6 py-4 text-sm text-gray-600 max-w-xs truncate">
                                                    {log.subject}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${log.status === 'sent'
                                                        ? 'bg-green-100 text-green-800'
                                                        : 'bg-red-100 text-red-800'
                                                        }`}>
                                                        {log.status === 'sent' ? <FaCheckCircle className="mr-1" /> : <FaTimesCircle className="mr-1" />}
                                                        {log.status.toUpperCase()}
                                                    </span>
                                                    {log.error && <p className="text-xs text-red-500 mt-1 max-w-xs truncate">{log.error}</p>}
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
};

export default NotificationsPage;
