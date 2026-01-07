import { useSelector } from 'react-redux';
import type { RootState } from '../redux/store';

export const ActiveUsers = () => {
    const { users, username, userId, typingUsers, sessionExpiry } = useSelector(
        (state: RootState) => state.session
    );

    // Format remaining time
    const formatTime = (seconds: number | null) => {
        if (!seconds) return 'N/A';
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    return (
        <div className="w-64 bg-gray-800 border-l border-gray-700 p-6 flex flex-col">
            {/* Session Timer */}
            <div className="mb-6 pb-4 border-b border-gray-700">
                <h3 className="text-lg font-bold text-white mb-2">⏱️ Session</h3>
                <div className="text-sm text-gray-300">
                    Time Left: <span className="text-blue-400 font-mono">{formatTime(sessionExpiry)}</span>
                </div>
                <div className="text-xs text-gray-500 mt-2">Auto-cleanup: 15 mins</div>
            </div>

            {/* Active Users */}
            <div className="mb-6">
                <h3 className="text-lg font-bold text-white mb-3">👥 Active Users ({users.length})</h3>

                <div className="space-y-2">
                    {users.map((user) => (
                        <div
                            key={user.userId}
                            className="bg-gray-700 p-3 rounded flex items-center gap-2 hover:bg-gray-600 transition"
                        >
                            {/* Color indicator */}
                            <div
                                className="w-3 h-3 rounded-full flex-shrink-0"
                                style={{ backgroundColor: user.color || '#999' }}
                            />

                            <div className="flex-1 min-w-0">
                                <div className="text-sm text-white truncate">
                                    {user.username}
                                    {user.userId === userId && ' (You)'}
                                </div>

                                {/* Typing indicator */}
                                {typingUsers.includes(user.username) && (
                                    <div className="text-xs text-green-400 flex items-center gap-1">
                                        <span>typing</span>
                                        <span className="animate-pulse">●</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Stats */}
            <div className="mt-auto text-xs text-gray-500 border-t border-gray-700 pt-4">
                <div>Users connected: {users.length}</div>
                <div>Users typing: {typingUsers.length}</div>
            </div>
        </div>
    );
};
