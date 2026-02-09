import { Routes, Route } from 'react-router-dom';

// User Pages
import SplashScreen from './pages/user/SplashScreen';
import LandingPage from './pages/user/LandingPage';
import LoginPage from './pages/user/LoginPage';
import RegistrationFlow from './pages/user/RegistrationFlow';
import SuccessPage from './pages/user/SuccessPage';
import ChatPage from './pages/user/ChatPage';
import RevealPage from './pages/user/RevealPage';

// Admin Pages
import Dashboard from './pages/admin/Dashboard';
import UsersPage from './pages/admin/UsersPage';
import MatchesPage from './pages/admin/MatchesPage';
import SettingsPage from './pages/admin/SettingsPage';
import NotificationsPage from './pages/admin/NotificationsPage';

function App() {
    return (
        <Routes>
            {/* User Routes */}
            <Route path="/" element={<SplashScreen />} />
            <Route path="/welcome" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegistrationFlow />} />
            <Route path="/success" element={<SuccessPage />} />
            <Route path="/chat/:uniqueId" element={<ChatPage />} />
            <Route path="/reveal" element={<RevealPage />} />

            {/* Admin Routes */}
            <Route path="/admin" element={<Dashboard />} />
            <Route path="/admin/users" element={<UsersPage />} />
            <Route path="/admin/matches" element={<MatchesPage />} />
            <Route path="/admin/settings" element={<SettingsPage />} />
            <Route path="/admin/notifications" element={<NotificationsPage />} />
        </Routes>
    );
}

export default App;