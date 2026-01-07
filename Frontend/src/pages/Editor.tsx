import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { sessionActions } from '../redux/slices/sessionSlice';
import { initSocket, disconnectSocket } from '../services/socketService';
import { CodeEditor } from '../components/CodeEditor';
import { ActiveUsers } from '../components/ActiveUsers';
import { CursorMarker } from '../components/CursorMarker';
import { OutputPanel } from '../components/OutputPanel';
import { SessionControl } from '../components/SessionControl';
import type { RootState } from '../redux/store';
import axios from 'axios';

export const Editor = () => {
    const { roomId } = useParams<{ roomId: string }>();
    const dispatch = useDispatch();
    const { isConnected, userId, username, sessionExpiry, users } = useSelector(
        (state: RootState) => state.session
    );
    const [copied, setCopied] = useState(false);

    // Session expiry countdown
    useEffect(() => {
        const interval = setInterval(() => {
            dispatch(sessionActions.decrementExpiry());
        }, 1000);

        return () => clearInterval(interval);
    }, [dispatch]);

    // Session cleanup when expired
    useEffect(() => {
        if (sessionExpiry === 0) {
            alert('Session expired! Redirecting...');
            disconnectSocket();
            window.location.href = '/';
        }
    }, [sessionExpiry]);

    // Initialize socket
    useEffect(() => {
        const userId = localStorage.getItem('userId') || `user_${Math.random().toString(36).substr(2, 9)}`;
        const username = localStorage.getItem('username') || 'Anonymous';

        localStorage.setItem('userId', userId);
        localStorage.setItem('username', username);

        const fetchSession = async () => {
            try {
                const response = await axios.get(
                    `${import.meta.env.VITE_API_URL}/api/sessions/${roomId}`
                );

                // Set first user as creator
                const isCreator = Object.keys(response.data.users).length === 0;

                dispatch(sessionActions.setSession({
                    roomId: roomId!,
                    userId,
                    username
                }));

                if (isCreator) {
                    dispatch(sessionActions.setCreator(userId));
                }

                await initSocket(roomId!, userId, username);
                dispatch(sessionActions.setConnected(true));
            } catch (error) {
                console.error('Error:', error);
            }
        };

        fetchSession();

        return () => {
            disconnectSocket();
            dispatch(sessionActions.setConnected(false));
        };
    }, [roomId, dispatch]);

    const copyToClipboard = () => {
        navigator.clipboard.writeText(`${import.meta.env.VITE_FRONTEND_URL}/editor/${roomId}`);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const userColor = users.find(u => u.userId === userId)?.color || '#4ECDC4';

    return (
        <div className="flex h-screen bg-gray-900 text-white">
            {/* Cursor markers */}
            <CursorMarker />

            {/* Main area */}
            <div className="flex-1 flex flex-col">
                {/* Header */}
                <div className="bg-gray-800 border-b border-gray-700 px-6 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <h1 className="text-2xl font-bold">CodeShare</h1>
                        <code className="bg-gray-700 px-3 py-1 rounded text-sm">{roomId}</code>
                    </div>

                    <div className="flex items-center gap-4">
                        <span className={`px-3 py-1 rounded text-sm ${isConnected ? 'bg-green-600' : 'bg-red-600'}`}>
                            {isConnected ? 'Connected' : 'Disconnected'}
                        </span>
                        <SessionControl />
                    </div>
                </div>

                {/* Editor + Output (split) */}
                <div className="flex-1 flex flex-col overflow-hidden">
                    {/* Editor */}
                    <div className="flex-1 overflow-hidden">
                        <CodeEditor userColor={userColor} />
                    </div>

                    {/* Output Panel */}
                    <div className="h-48 overflow-hidden">
                        <OutputPanel />
                    </div>
                </div>

                {/* Share Link Footer */}
                <div className="bg-gray-800 border-t border-gray-700 px-6 py-3 flex items-center justify-between">
                    <input
                        type="text"
                        value={`${import.meta.env.VITE_FRONTEND_URL}/editor/${roomId}`}
                        readOnly
                        className="bg-gray-700 text-gray-300 px-3 py-2 rounded flex-1 text-sm font-mono"
                    />
                    <button
                        onClick={copyToClipboard}
                        className="ml-3 bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded transition"
                    >
                        {copied ? '✓ Copied!' : 'Copy Link'}
                    </button>
                </div>
            </div>

            {/* Right Sidebar */}
            <ActiveUsers />
        </div>
    );
};
