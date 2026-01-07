import { useSelector } from 'react-redux';
import type { RootState } from '../redux/store';

interface CursorMarker {
    userId: string;
    username: string;
    line: number;
    color: string;
}

export const CursorMarker = () => {
    const { users, userId } = useSelector((state: RootState) => state.session);

    // Get other users' cursor positions
    const remoteCursors: CursorMarker[] = users
        .filter(u => u.userId !== userId && u.cursor)
        .map(u => ({
            userId: u.userId,
            username: u.username,
            line: u.cursor?.line || 0,
            color: u.color || '#999'
        }));

    return (
        <div className="fixed pointer-events-none top-0 left-0 right-0 bottom-0 z-0">
            {remoteCursors.map((cursor) => (
                <div
                    key={cursor.userId}
                    className="absolute left-0 right-0 h-6 opacity-20 transition-all duration-100"
                    style={{
                        backgroundColor: cursor.color,
                        top: `${cursor.line * 20}px` // Approximate line height
                    }}
                >
                    {/* Only show label on top of visible area */}
                    {cursor.line === 0 && (
                        <div
                            className="absolute top-0 left-12 text-xs px-2 py-1 rounded text-white font-semibold whitespace-nowrap z-10"
                            style={{ backgroundColor: cursor.color }}
                        >
                            {cursor.username}
                        </div>
                    )}
                </div>
            ))}
        </div>
    );
};
