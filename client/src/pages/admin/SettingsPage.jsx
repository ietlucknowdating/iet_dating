import { useState, useEffect } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { FaChartBar, FaUsers, FaHeart, FaCog, FaBell, FaSignOutAlt, FaSave } from 'react-icons/fa';
import axios from 'axios';
import toast from 'react-hot-toast';

const SettingsPage = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [settings, setSettings] = useState({
        registrationOpen: true,
        chatEnabled: true,
        maxRegistrations: 5000
    });
    const [loading, setLoading] = useState(true);

    const navItems = [
        { path: '/admin', icon: FaChartBar, label: 'Dashboard' },
        { path: '/admin/users', icon: FaUsers, label: 'Users' },
        { path: '/admin/matches', icon: FaHeart, label: 'Matches' },
        { path: '/admin/settings', icon: FaCog, label: 'Settings' },
        { path: '/admin/notifications', icon: FaBell, label: 'Notifications' },
    ];

    useEffect(() => {
        const token = localStorage.getItem('adminToken');
        if (!token) { navigate('/register'); return; }
        fetchSettings();
    }, [navigate]);

    const fetchSettings = async () => {
        try {
            const token = localStorage.getItem('adminToken');
            const res = await axios.get('/api/admin/settings', { headers: { Authorization: `Bearer ${token}` } });
            setSettings(res.data.settings);
        } catch { toast.error('Failed to load settings'); }
        finally { setLoading(false); }
    };

    const updateSetting = async (key, value) => {
        try {
            const token = localStorage.getItem('adminToken');
            await axios.put('/api/admin/settings', { key, value }, { headers: { Authorization: `Bearer ${token}` } });
            setSettings({ ...settings, [key]: value });
            toast.success('Setting updated!');
        } catch { toast.error('Failed to update'); }
    };

    const handleLogout = () => { localStorage.removeItem('adminToken'); navigate('/'); };

    if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="spinner" /></div>;

    return (
        <div className="min-h-screen bg-gray-100 flex">
            <div className="w-64 bg-white shadow-lg hidden md:block">
                <div className="p-6 border-b"><h1 className="text-xl font-bold text-primary-pink">💕 Admin</h1></div>
                <nav className="p-4 space-y-2">
                    {navItems.map((item) => (<Link key={item.path} to={item.path} className={`flex items-center gap-3 px-4 py-3 rounded-xl ${location.pathname === item.path ? 'bg-primary-light text-primary-pink' : 'text-gray-600 hover:bg-gray-100'}`}><item.icon />{item.label}</Link>))}
                    <button onClick={handleLogout} className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:text-red-500 w-full"><FaSignOutAlt />Logout</button>
                </nav>
            </div>
            <div className="flex-1 pb-20 md:pb-0">
                <header className="bg-white shadow-sm px-6 py-4"><h2 className="text-xl font-semibold">Settings</h2></header>
                <main className="p-6 max-w-2xl space-y-6">
                    <div className="bg-white rounded-2xl shadow-md p-6">
                        <h3 className="font-semibold mb-4">📝 Registration</h3>
                        <div className="flex items-center justify-between mb-4">
                            <div><p className="font-medium">Status</p><p className="text-sm text-gray-500">Allow new registrations</p></div>
                            <button onClick={() => updateSetting('registrationOpen', !settings.registrationOpen)} className={`w-14 h-8 rounded-full ${settings.registrationOpen ? 'bg-green-500' : 'bg-gray-300'}`}>
                                <div className={`w-6 h-6 bg-white rounded-full shadow ${settings.registrationOpen ? 'translate-x-7' : 'translate-x-1'}`} />
                            </button>
                        </div>
                        <div className="flex gap-2">
                            <input type="number" value={settings.maxRegistrations} onChange={(e) => setSettings({ ...settings, maxRegistrations: parseInt(e.target.value) })} className="input-field flex-1" placeholder="Max registrations" />
                            <button onClick={() => updateSetting('maxRegistrations', settings.maxRegistrations)} className="px-4 py-2 bg-primary-pink text-white rounded-lg"><FaSave /></button>
                        </div>
                    </div>
                    <div className="bg-white rounded-2xl shadow-md p-6">
                        <h3 className="font-semibold mb-4">💬 Chat</h3>
                        <div className="flex items-center justify-between">
                            <div><p className="font-medium">Enable Chat</p><p className="text-sm text-gray-500">Allow matched users to chat</p></div>
                            <button onClick={() => updateSetting('chatEnabled', !settings.chatEnabled)} className={`w-14 h-8 rounded-full ${settings.chatEnabled ? 'bg-green-500' : 'bg-gray-300'}`}>
                                <div className={`w-6 h-6 bg-white rounded-full shadow ${settings.chatEnabled ? 'translate-x-7' : 'translate-x-1'}`} />
                            </button>
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
};

export default SettingsPage;
