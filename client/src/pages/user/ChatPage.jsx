import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import ChatInterface from '../../components/ChatInterface';

const ChatPage = () => {
    const { uniqueId } = useParams();
    const navigate = useNavigate();
    const [matchData, setMatchData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchMatch = async () => {
            try {
                const res = await axios.get(`/api/user/${uniqueId}/match`);

                if (!res.data.hasMatch) {
                    navigate('/reveal');
                    toast.error('No match found yet');
                    return;
                }

                setMatchData(res.data);
            } catch (error) {
                console.error(error);
                toast.error('Failed to load chat');
                navigate('/reveal');
            } finally {
                setLoading(false);
            }
        };

        fetchMatch();
    }, [uniqueId, navigate]);

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="w-16 h-16 border-4 border-primary-pink border-t-transparent rounded-full animate-spin"></div>
            </div>
        );
    }

    return (
        <ChatInterface
            match={matchData}
            userUniqueId={uniqueId}
            onBack={() => navigate('/reveal')}
        />
    );
};

export default ChatPage;