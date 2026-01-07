import { useSelector } from 'react-redux';
import type { RootState } from '../redux/store';

interface CursorPosition {
    userId: string;
    username: string;
    x: number;
    y: number;
    color: string;
}

export const CursorOverlay = () => {
    const { users, userId } = useSelector((state: RootState) => state.session);

    // Get other users' cursor positions
    const remoteCursors = users
        .filter(u => u.userId !== userId && u.cursor)
        .map(u => ({
            userId: u.userId,
            username: u.username,
            color: u.color || '#999'
        }));

    return (
        <>
            {remoteCursors.map((cursor) => (
                <div
                    key={cursor.userId}
                    className="fixed pointer-events-none"
                    style={{
                        left: `${Math.random() * window.innerWidth}px`,
                        top: `${Math.random() * window.innerHeight}px`
                    }}
                >
                    {/* Cursor Line */}
                    <div
                        className="w-0.5 h-5"
                        style={{ backgroundColor: cursor.color }}
                    />

                    {/* Username Label */}
                    <div
                        className="text-xs px-2 py-1 rounded text-white whitespace-nowrap mt-1"
                        style={{ backgroundColor: cursor.color }}
                    >
                        {cursor.username}
                    </div>
                </div>
            ))}
        </>
    );
};
