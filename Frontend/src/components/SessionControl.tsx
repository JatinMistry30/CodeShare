import { useSelector } from 'react-redux';
import { useParams, useNavigate } from 'react-router-dom';
import { disconnectSocket } from '../services/socketService';
import type { RootState } from '../redux/store';
import axios from 'axios';

export const SessionControl = () => {
    const { roomId } = useParams<{ roomId: string }>();
    const navigate = useNavigate();
    const { isCreator, userId } = useSelector((state: RootState) => state.session);
    const [loading, setLoading] = React.useState(false);

    const handleCloseSession = async () => {
        if (!confirm('Are you sure? This will close the session for all users.')) {
            return;
        }

        setLoading(true);
        try {
            await axios.delete(
                `${import.meta.env.VITE_API_URL}/api/sessions/${roomId}`
            );

            disconnectSocket();
            alert('Session closed successfully');
            navigate('/');
        } catch (error) {
            console.error('Error closing session:', error);
            alert('Failed to close session');
        } finally {
            setLoading(false);
        }
    };

    const handleExitSession = () => {
        disconnectSocket();
        navigate('/');
    };

    return (
        <div className="flex gap-2">
            {isCreator ? (
                <button
                    onClick={handleCloseSession}
                    disabled={loading}
                    className="bg-red-600 hover:bg-red-700 disabled:bg-gray-600 px-4 py-2 rounded text-white flex items-center gap-2 transition"
                    title="Close session for all users"
                >
                    {loading ? '⏳' : '🔒'} Close Session
                </button>
            ) : (
                <button
                    onClick={handleExitSession}
                    className="bg-orange-600 hover:bg-orange-700 px-4 py-2 rounded text-white flex items-center gap-2 transition"
                    title="Exit this session"
                >
                    🚪 Exit
                </button>
            )}
        </div>
    );
};

// Don't forget the import
import React from 'react';
