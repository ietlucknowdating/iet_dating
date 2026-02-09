import { useState, useEffect } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaChartBar, FaUsers, FaHeart, FaCog, FaBell, FaSignOutAlt, FaPlay, FaTrash, FaPlus } from 'react-icons/fa';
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
    const handleLogout = () => { localStorage.removeItem('adminToken'); navigate('/'); };
    return (
        <div className="min-h-screen bg-gray-100 flex">
            <div className="w-64 bg-white shadow-lg hidden md:block">
                <div className="p-6 border-b"><h1 className="text-xl font-bold text-primary-pink font-poppins">💕 Admin Panel</h1></div>
                <nav className="p-4 space-y-2">
                    {navItems.map((item) => (
                        <Link key={item.path} to={item.path} className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${location.pathname === item.path ? 'bg-primary-light text-primary-pink' : 'text-gray-600 hover:bg-gray-100'}`}>
                            <item.icon /><span className="font-medium">{item.label}</span>
                        </Link>
                    ))}
                    <button onClick={handleLogout} className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-600 hover:bg-red-50 hover:text-red-500 w-full"><FaSignOutAlt /><span className="font-medium">Logout</span></button>
                </nav>
            </div>
            <div className="fixed bottom-0 left-0 right-0 bg-white shadow-lg border-t md:hidden z-50">
                <div className="flex justify-around py-2">
                    {navItems.slice(0, 4).map((item) => (<Link key={item.path} to={item.path} className={`flex flex-col items-center p-2 ${location.pathname === item.path ? 'text-primary-pink' : 'text-gray-400'}`}><item.icon className="text-xl" /><span className="text-xs mt-1">{item.label}</span></Link>))}
                </div>
            </div>
            <div className="flex-1 pb-20 md:pb-0">
                <header className="bg-white shadow-sm px-6 py-4"><h2 className="text-xl font-semibold text-gray-800">{title}</h2></header>
                <main className="p-6">{children}</main>
            </div>
        </div>
    );
};

const MatchesPage = () => {
    const navigate = useNavigate();
    const [matches, setMatches] = useState([]);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [running, setRunning] = useState(false);
    const [stats, setStats] = useState(null);
    const [showManual, setShowManual] = useState(false);
    const [manualMatch, setManualMatch] = useState({ user1: '', user2: '' });

    useEffect(() => {
        const token = localStorage.getItem('adminToken');
        if (!token) { navigate('/register'); return; }
        fetchMatches();
        fetchUsers();
    }, [navigate]);

    const fetchMatches = async () => {
        try {
            const token = localStorage.getItem('adminToken');
            const res = await axios.get('/api/admin/matches', { headers: { Authorization: `Bearer ${token}` } });
            setMatches(res.data.matches);
        } catch { toast.error('Failed to load matches'); }
        finally { setLoading(false); }
    };

    const fetchUsers = async () => {
        try {
            const token = localStorage.getItem('adminToken');
            const res = await axios.get('/api/admin/users?limit=1000', { headers: { Authorization: `Bearer ${token}` } });
            setUsers(res.data.users.filter(u => !u.matchedWith));
        } catch { }
    };

    const runMatching = async () => {
        if (!confirm('Run matching algorithm? This will create matches for all unmatched users.')) return;
        setRunning(true);
        try {
            const token = localStorage.getItem('adminToken');
            const res = await axios.post('/api/admin/matches/run', {}, { headers: { Authorization: `Bearer ${token}` } });
            setStats(res.data);
            toast.success(`Created ${res.data.totalMatches} matches!`);
            fetchMatches();
            fetchUsers();
        } catch { toast.error('Matching failed'); }
        finally { setRunning(false); }
    };

    const deleteMatch = async (id) => {
        if (!confirm('Delete this match?')) return;
        try {
            const token = localStorage.getItem('adminToken');
            await axios.delete(`/api/admin/matches/${id}`, { headers: { Authorization: `Bearer ${token}` } });
            toast.success('Match deleted');
            fetchMatches();
            fetchUsers();
        } catch { toast.error('Failed to delete match'); }
    };

    const createManualMatch = async () => {
        if (!manualMatch.user1 || !manualMatch.user2) { toast.error('Select both users'); return; }
        try {
            const token = localStorage.getItem('adminToken');
            await axios.post('/api/admin/matches/manual', { user1Id: manualMatch.user1, user2Id: manualMatch.user2 }, { headers: { Authorization: `Bearer ${token}` } });
            toast.success('Match created!');
            setShowManual(false);
            setManualMatch({ user1: '', user2: '' });
            fetchMatches();
            fetchUsers();
        } catch { toast.error('Failed to create match'); }
    };

    return (
        <AdminLayout title="Matches Management">
            <div className="grid lg:grid-cols-2 gap-6 mb-6">
                <div className="bg-white rounded-2xl shadow-md p-6">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2"><FaHeart className="text-primary-pink" /> Matching Engine</h3>
                    <p className="text-sm text-gray-500 mb-4">Run the matching algorithm to pair users based on preferences, branch, year, and bio keywords.</p>
                    <motion.button onClick={runMatching} disabled={running} className="w-full py-3 bg-gradient-to-r from-primary-pink to-primary-rose text-white rounded-xl font-medium flex items-center justify-center gap-2 disabled:opacity-50" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                        {running ? 'Running...' : <><FaPlay /> Run Matching Algorithm</>}
                    </motion.button>
                    {stats && (
                        <div className="mt-4 p-4 bg-green-50 rounded-xl text-sm">
                            <p>✅ Total Users: {stats.totalUsers}</p>
                            <p>💕 Matches Created: {stats.totalMatches}</p>
                            <p>⚠️ Unmatched: {stats.unmatchedUsers}</p>
                            <p>📊 Avg Score: {stats.averageScore}%</p>
                        </div>
                    )}
                </div>
                <div className="bg-white rounded-2xl shadow-md p-6">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2"><FaPlus className="text-primary-pink" /> Manual Match</h3>
                    <p className="text-sm text-gray-500 mb-4">Create a match between two specific users manually.</p>
                    <div className="space-y-3">
                        <select value={manualMatch.user1} onChange={(e) => setManualMatch({ ...manualMatch, user1: e.target.value })} className="input-field">
                            <option value="">Select User 1...</option>
                            {users.map(u => <option key={u._id} value={u._id}>{u.nickname} ({u.gender})</option>)}
                        </select>
                        <select value={manualMatch.user2} onChange={(e) => setManualMatch({ ...manualMatch, user2: e.target.value })} className="input-field">
                            <option value="">Select User 2...</option>
                            {users.filter(u => u._id !== manualMatch.user1).map(u => <option key={u._id} value={u._id}>{u.nickname} ({u.gender})</option>)}
                        </select>
                        <button onClick={createManualMatch} className="w-full py-2 bg-primary-pink text-white rounded-lg font-medium hover:bg-primary-deep">Create Match</button>
                    </div>
                </div>
            </div>

            <div className="bg-white rounded-2xl shadow-md overflow-hidden">
                <div className="px-6 py-4 border-b"><h3 className="font-semibold text-gray-800">All Matches ({matches.length})</h3></div>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50">
                            <tr className="text-left text-sm text-gray-500">
                                <th className="px-6 py-4">User 1</th>
                                <th className="px-6 py-4">User 2</th>
                                <th className="px-6 py-4">Score</th>
                                <th className="px-6 py-4">Status</th>
                                <th className="px-6 py-4">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan={5} className="text-center py-8"><div className="spinner mx-auto" /></td></tr>
                            ) : matches.length === 0 ? (
                                <tr><td colSpan={5} className="text-center py-8 text-gray-500">No matches yet</td></tr>
                            ) : matches.map((match) => (
                                <tr key={match._id} className="border-t hover:bg-gray-50">
                                    <td className="px-6 py-4">
                                        <div className="font-medium">{match.user1?.nickname}</div>
                                        <div className="text-xs text-gray-500">{match.user1?.gender} • {match.user1?.branch}</div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="font-medium">{match.user2?.nickname}</div>
                                        <div className="text-xs text-gray-500">{match.user2?.gender} • {match.user2?.branch}</div>
                                    </td>
                                    <td className="px-6 py-4"><span className="text-lg font-bold text-primary-pink">{match.matchScore}%</span></td>
                                    <td className="px-6 py-4">
                                        <span className={`text-xs px-2 py-1 rounded-full ${match.isRevealed ? 'bg-green-100 text-green-600' : 'bg-yellow-100 text-yellow-600'}`}>
                                            {match.isRevealed ? 'Revealed' : 'Pending'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <motion.button onClick={() => deleteMatch(match._id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg" whileHover={{ scale: 1.1 }}><FaTrash /></motion.button>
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

export default MatchesPage;
