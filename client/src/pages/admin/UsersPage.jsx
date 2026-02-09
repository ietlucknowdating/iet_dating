import { useState, useEffect } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
    FaChartBar, FaUsers, FaHeart, FaCog, FaBell, FaSignOutAlt,
    FaSearch, FaEye, FaTrash, FaDownload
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
            <div className="w-64 bg-white shadow-lg hidden md:block">
                <div className="p-6 border-b">
                    <h1 className="text-xl font-bold text-primary-pink font-poppins">💕 Admin Panel</h1>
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
                        className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-600 hover:bg-red-50 hover:text-red-500 w-full"
                    >
                        <FaSignOutAlt />
                        <span className="font-medium">Logout</span>
                    </button>
                </nav>
            </div>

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

            <div className="flex-1 pb-20 md:pb-0">
                <header className="bg-white shadow-sm px-6 py-4">
                    <h2 className="text-xl font-semibold text-gray-800">{title}</h2>
                </header>
                <main className="p-6">{children}</main>
            </div>
        </div>
    );
};

const UsersPage = () => {
    const navigate = useNavigate();
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [filters, setFilters] = useState({ gender: '', branch: '', year: '' });
    const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
    const [selectedUser, setSelectedUser] = useState(null);

    useEffect(() => {
        const token = localStorage.getItem('adminToken');
        if (!token) {
            navigate('/register');
            return;
        }
        fetchUsers();
    }, [navigate, pagination.page, filters]);

    const fetchUsers = async () => {
        try {
            const token = localStorage.getItem('adminToken');
            const params = new URLSearchParams({
                page: pagination.page,
                search,
                ...filters
            });
            const res = await axios.get(`/api/admin/users?${params}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setUsers(res.data.users);
            setPagination(res.data.pagination);
        } catch (error) {
            toast.error('Failed to load users');
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = (e) => {
        e.preventDefault();
        fetchUsers();
    };

    const deleteUser = async (id) => {
        if (!confirm('Are you sure you want to delete this user?')) return;
        try {
            const token = localStorage.getItem('adminToken');
            await axios.delete(`/api/admin/users/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            toast.success('User deleted');
            fetchUsers();
        } catch {
            toast.error('Failed to delete user');
        }
    };

    const exportCSV = () => {
        const csv = [
            ['ID', 'Nickname', 'Gender', 'Interested In', 'Branch', 'Year', 'Verified', 'Created At'].join(','),
            ...users.map(u => [
                u.uniqueId,
                u.nickname,
                u.gender,
                u.interestedIn,
                u.branch || '',
                u.year || '',
                u.isVerified ? 'Yes' : 'No',
                new Date(u.createdAt).toISOString()
            ].join(','))
        ].join('\n');

        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'users.csv';
        a.click();
    };

    const branches = ['CSE', 'IT', 'ECE', 'EE', 'ME', 'CE', 'Chemical', 'Other'];
    const years = ['1st Year', '2nd Year', '3rd Year', '4th Year', 'Alumni'];

    return (
        <AdminLayout title="Users Management">
            {/* Filters */}
            <div className="bg-white rounded-2xl shadow-md p-4 mb-6">
                <form onSubmit={handleSearch} className="flex flex-wrap gap-3 items-center">
                    <div className="flex-1 min-w-[200px]">
                        <div className="relative">
                            <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search by nickname..."
                                className="w-full pl-10 pr-4 py-2 border rounded-lg focus:border-primary-pink focus:outline-none"
                            />
                        </div>
                    </div>
                    <select
                        value={filters.gender}
                        onChange={(e) => setFilters({ ...filters, gender: e.target.value })}
                        className="px-4 py-2 border rounded-lg focus:border-primary-pink focus:outline-none"
                    >
                        <option value="">All Genders</option>
                        <option value="male">Male</option>
                        <option value="female">Female</option>
                        <option value="other">Other</option>
                    </select>
                    <select
                        value={filters.branch}
                        onChange={(e) => setFilters({ ...filters, branch: e.target.value })}
                        className="px-4 py-2 border rounded-lg focus:border-primary-pink focus:outline-none"
                    >
                        <option value="">All Branches</option>
                        {branches.map(b => <option key={b} value={b}>{b}</option>)}
                    </select>
                    <button
                        type="submit"
                        className="px-4 py-2 bg-primary-pink text-white rounded-lg hover:bg-primary-deep"
                    >
                        Search
                    </button>
                    <button
                        type="button"
                        onClick={exportCSV}
                        className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 flex items-center gap-2"
                    >
                        <FaDownload /> Export CSV
                    </button>
                </form>
            </div>

            {/* Users Table */}
            <div className="bg-white rounded-2xl shadow-md overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50">
                            <tr className="text-left text-sm text-gray-500">
                                <th className="px-6 py-4">ID</th>
                                <th className="px-6 py-4">Nickname</th>
                                <th className="px-6 py-4">Gender</th>
                                <th className="px-6 py-4">Interest</th>
                                <th className="px-6 py-4">Branch</th>
                                <th className="px-6 py-4">Year</th>
                                <th className="px-6 py-4">Matched</th>
                                <th className="px-6 py-4">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan={8} className="text-center py-8"><div className="spinner mx-auto" /></td></tr>
                            ) : users.length === 0 ? (
                                <tr><td colSpan={8} className="text-center py-8 text-gray-500">No users found</td></tr>
                            ) : users.map((user) => (
                                <tr key={user._id} className="border-t hover:bg-gray-50">
                                    <td className="px-6 py-4 font-mono text-sm text-gray-600">{user.uniqueId}</td>
                                    <td className="px-6 py-4 font-medium">{user.nickname}</td>
                                    <td className="px-6 py-4">
                                        <span className={`text-xs px-2 py-1 rounded-full ${user.gender === 'male' ? 'bg-blue-100 text-blue-600' :
                                                user.gender === 'female' ? 'bg-pink-100 text-pink-600' :
                                                    'bg-gray-100 text-gray-600'
                                            }`}>{user.gender}</span>
                                    </td>
                                    <td className="px-6 py-4 text-sm">{user.interestedIn}</td>
                                    <td className="px-6 py-4 text-sm">{user.branch || '-'}</td>
                                    <td className="px-6 py-4 text-sm">{user.year || '-'}</td>
                                    <td className="px-6 py-4">
                                        {user.matchedWith ? (
                                            <span className="text-xs px-2 py-1 rounded-full bg-green-100 text-green-600">
                                                ✓ {user.matchedWith.nickname}
                                            </span>
                                        ) : (
                                            <span className="text-xs text-gray-400">Not matched</span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex gap-2">
                                            <motion.button
                                                onClick={() => setSelectedUser(user)}
                                                className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg"
                                                whileHover={{ scale: 1.1 }}
                                            >
                                                <FaEye />
                                            </motion.button>
                                            <motion.button
                                                onClick={() => deleteUser(user._id)}
                                                className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
                                                whileHover={{ scale: 1.1 }}
                                            >
                                                <FaTrash />
                                            </motion.button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                <div className="flex items-center justify-between px-6 py-4 border-t">
                    <p className="text-sm text-gray-500">
                        Showing {users.length} of {pagination.total} users
                    </p>
                    <div className="flex gap-2">
                        <button
                            onClick={() => setPagination({ ...pagination, page: pagination.page - 1 })}
                            disabled={pagination.page <= 1}
                            className="px-4 py-2 border rounded-lg disabled:opacity-50 hover:bg-gray-50"
                        >
                            Previous
                        </button>
                        <button
                            onClick={() => setPagination({ ...pagination, page: pagination.page + 1 })}
                            disabled={pagination.page >= pagination.pages}
                            className="px-4 py-2 border rounded-lg disabled:opacity-50 hover:bg-gray-50"
                        >
                            Next
                        </button>
                    </div>
                </div>
            </div>

            {/* User Detail Modal */}
            {selectedUser && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setSelectedUser(null)}>
                    <motion.div
                        className="bg-white rounded-2xl shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto"
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="p-6 border-b flex items-center justify-between">
                            <h3 className="text-lg font-semibold">User Details</h3>
                            <button onClick={() => setSelectedUser(null)} className="text-gray-400 hover:text-gray-600">✕</button>
                        </div>
                        <div className="p-6 space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div><span className="text-gray-500 text-sm">ID</span><p className="font-mono">{selectedUser.uniqueId}</p></div>
                                <div><span className="text-gray-500 text-sm">Nickname</span><p className="font-medium">{selectedUser.nickname}</p></div>
                                <div><span className="text-gray-500 text-sm">Gender</span><p>{selectedUser.gender}</p></div>
                                <div><span className="text-gray-500 text-sm">Interested In</span><p>{selectedUser.interestedIn}</p></div>
                                <div><span className="text-gray-500 text-sm">Branch</span><p>{selectedUser.branch || '-'}</p></div>
                                <div><span className="text-gray-500 text-sm">Year</span><p>{selectedUser.year || '-'}</p></div>
                            </div>
                            <div>
                                <span className="text-gray-500 text-sm">Bio</span>
                                <p className="mt-1 text-gray-700">{selectedUser.bio}</p>
                            </div>
                            {selectedUser.instagram && (
                                <div><span className="text-gray-500 text-sm">Instagram</span><p>@{selectedUser.instagram}</p></div>
                            )}
                            {selectedUser.matchedWith && (
                                <div className="p-4 bg-green-50 rounded-xl">
                                    <span className="text-green-600 font-medium">Matched with: {selectedUser.matchedWith.nickname}</span>
                                    <p className="text-sm text-gray-600">Score: {selectedUser.matchScore}%</p>
                                </div>
                            )}
                        </div>
                    </motion.div>
                </div>
            )}
        </AdminLayout>
    );
};

export default UsersPage;
