import { useState } from 'react';
import { FaChevronLeft, FaSearch, FaEllipsisV } from 'react-icons/fa';
import ChatInterface from './ChatInterface';
import { motion, AnimatePresence } from 'framer-motion';

const ChatLayout = ({ match, userUniqueId, onBack }) => {
    // For now, we only have one match, so selectedMatchId is just the current match's ID
    const [selectedMatchId, setSelectedMatchId] = useState(match._id);
    const [isMobileView, setIsMobileView] = useState(window.innerWidth < 768);

    // Initial check for mobile view
    useState(() => {
        const handleResize = () => setIsMobileView(window.innerWidth < 768);
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    const handleMatchSelect = (id) => {
        setSelectedMatchId(id);
    };

    const handleMobileBack = () => {
        // If in chat view on mobile, back goes to list. If in list, back goes to onBack (parent)
        if (selectedMatchId && isMobileView) {
            setSelectedMatchId(null);
        } else {
            onBack();
        }
    };

    // If on mobile and a match is selected, show only ChatInterface
    if (isMobileView && selectedMatchId) {
        return (
            <div className="h-[100dvh] w-full bg-gray-50 flex flex-col">
                <ChatInterface
                    match={match}
                    userUniqueId={userUniqueId}
                    onBack={() => setSelectedMatchId(null)}
                />
            </div>
        );
    }

    return (
        <div className="flex h-screen bg-gray-100 overflow-hidden relative">
            {/* Sidebar (Match List) */}
            <div className={`${isMobileView ? 'w-full' : 'w-[400px] border-r border-gray-200'} bg-white flex flex-col z-20`}>
                {/* Sidebar Header */}
                <div className="p-4 bg-gray-50 border-b border-gray-200 flex justify-between items-center sticky top-0">
                    <div className="flex items-center gap-3">
                        <button onClick={onBack} className="p-2 hover:bg-gray-200 rounded-full text-gray-500">
                            <FaChevronLeft />
                        </button>
                        <h2 className="font-bold text-xl text-gray-800">Chats</h2>
                    </div>
                </div>

                {/* Search (Visual Only for now) */}
                <div className="p-3">
                    <div className="bg-gray-100 rounded-lg flex items-center px-4 py-2 gap-2 text-gray-500">
                        <FaSearch />
                        <input
                            type="text"
                            placeholder="Search or start new chat"
                            className="bg-transparent border-none outline-none w-full text-sm"
                            disabled
                        />
                    </div>
                </div>

                {/* Match List */}
                <div className="flex-1 overflow-y-auto">
                    {/* Single Match Item */}
                    <div
                        onClick={() => handleMatchSelect(match._id)}
                        className={`flex items-center gap-3 p-4 cursor-pointer hover:bg-gray-50 transition-colors ${selectedMatchId === match._id ? 'bg-pink-50 hover:bg-pink-50' : ''}`}
                    >
                        <div className="relative">
                            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary-pink to-primary-rose flex items-center justify-center text-white font-bold text-lg">
                                {match.match.nickname.charAt(0).toUpperCase()}
                            </div>
                            {/* Online Indicator (mock) */}
                            <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
                        </div>

                        <div className="flex-1 min-w-0">
                            <div className="flex justify-between items-baseline mb-1">
                                <h3 className="font-semibold text-gray-900 truncate">
                                    {match.match.nickname}
                                </h3>
                                <span className="text-xs text-gray-400">
                                    {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                            </div>
                            <p className="text-sm text-gray-500 truncate">
                                Click to start chatting...
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Chat Area (Desktop Only Placeholder if no chat selected, usually selected by default) */}
            {!isMobileView && (
                <div className="flex-1 bg-gray-200 relative flex flex-col">
                    {selectedMatchId ? (
                        <ChatInterface
                            match={match}
                            userUniqueId={userUniqueId}
                            onBack={onBack} // On desktop, back might exit or just do nothing
                        />
                    ) : (
                        <div className="flex-1 flex flex-col items-center justify-center text-gray-500">
                            <p>Select a chat to start messaging</p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default ChatLayout;
