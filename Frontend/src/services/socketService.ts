import io, { Socket } from 'socket.io-client';
import { editorActions } from '../redux/slices/editorSlice';
import { sessionActions } from '../redux/slices/sessionSlice';
import { store } from '../redux/store';
import { v4 as uuidv4 } from 'uuid';

let socket: Socket | null = null;
let currentUserId: string | null = null;
let currentRoomId: string | null = null;
let isSocketReady = false;

// User colors for cursor tracking
const userColors = [
    '#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8',
    '#F7DC6F', '#BB8FCE', '#85C1E2', '#F8B739', '#52C41A'
];

let colorIndex = 0;

// Get unique color for each user
const getUserColor = () => {
    const color = userColors[colorIndex % userColors.length];
    colorIndex++;
    return color;
};

// Initialize socket connection with server
export const initSocket = (roomId: string, userId: string, username: string): Promise<Socket> => {
    return new Promise((resolve, reject) => {
        currentUserId = userId;
        currentRoomId = roomId;

        console.log(`Connecting to ${import.meta.env.VITE_API_URL}`);

        socket = io(import.meta.env.VITE_API_URL, {
            query: {
                roomId,
                userId,
                username
            },
            reconnection: true,
            reconnectionDelay: 1000,
            reconnectionDelayMax: 5000,
            reconnectionAttempts: 5
        });

        // Handle successful connection
        socket.on('connect', () => {
            console.log('Connected to server');
            isSocketReady = true;
            resolve(socket!);
        });

        // Receive initial state from server
        socket.on('sync-state', (data) => {
            console.log('Synced state from server');
            store.dispatch(editorActions.setCode(data.code));
            store.dispatch(editorActions.setLanguage(data.language));
            store.dispatch(sessionActions.setUsers(data.users));
        });

        // Receive code updates from other users
        socket.on('code-update', (data) => {
            if (data.userId !== currentUserId) {
                store.dispatch(editorActions.setCode(data.code));
            }
        });

        // Handle language change from other users
        socket.on('language-changed', (data) => {
            if (data.userId !== currentUserId) {
                store.dispatch(editorActions.setLanguage(data.language));
                console.log(`${data.username} changed language to ${data.language}`);
            }
        });

        // Update cursor position of other users
        socket.on('cursor-update', (data) => {
            store.dispatch(sessionActions.updateUserCursor({
                userId: data.userId,
                cursor: data.cursor,
                color: data.color
            }));
        });

        // Handle user typing status
        socket.on('user-typing', (data) => {
            const state = store.getState();
            let typingUsers = [...state.session.typingUsers];

            if (data.isTyping) {
                if (!typingUsers.includes(data.username)) {
                    typingUsers.push(data.username);
                }
            } else {
                typingUsers = typingUsers.filter(u => u !== data.username);
            }

            store.dispatch(sessionActions.setTypingUsers(typingUsers));
        });

        // Handle user joined event
        socket.on('user-joined', (data) => {
            console.log(`${data.username} joined`);
            store.dispatch(sessionActions.setUsers(data.users.map((u: any) => ({
                ...u,
                color: getUserColor()
            }))));
        });

        // Handle user left event
        socket.on('user-left', (data) => {
            console.log(`${data.username} left`);
            store.dispatch(sessionActions.removeUser(data.userId));
            store.dispatch(sessionActions.setUsers(data.users));
        });

        // Handle session expiration
        socket.on('session-expired', (data) => {
            console.error('Session expired');
            store.dispatch(sessionActions.clearSession());
            alert('Session expired! Please create a new one.');
        });

        // Handle disconnection
        socket.on('disconnect', () => {
            console.log('Disconnected from server');
            isSocketReady = false;
        });

        // Handle reconnection
        socket.on('reconnect', () => {
            console.log('Reconnected to server');
            isSocketReady = true;
        });
        // Session closed by admin
        socket.on('session-closed', (data) => {
            console.error('⛔ Session closed by admin');
            store.dispatch(sessionActions.clearSession());
            alert(data.message || 'Session closed');
            window.location.href = '/';
        });
        // Handle connection errors
        socket.on('connect_error', (error) => {
            console.error('Connection error:', error);
            reject(error);
        });
    });
};

// Send code update to server
export const sendCodeUpdate = (code: string) => {
    if (!socket || !isSocketReady) {
        return;
    }
    socket.emit('code-update', { code });
};

// Send language change to server
export const sendLanguageChange = (language: string) => {
    if (!socket || !isSocketReady) {
        return;
    }
    socket.emit('language-change', { language });
};

// Send cursor position to server
export const sendCursorPosition = (cursor: { line: number; column: number }, color: string) => {
    if (!socket || !isSocketReady) {
        return;
    }
    socket.emit('cursor-move', { cursor, color });
};

// Send typing status to server
export const sendTypingStatus = (isTyping: boolean) => {
    if (!socket || !isSocketReady) {
        return;
    }
    socket.emit('typing-status', { isTyping });
};

// Disconnect socket and cleanup
export const disconnectSocket = () => {
    isSocketReady = false;
    socket?.disconnect();
    currentUserId = null;
    currentRoomId = null;
};

// Get current socket instance
export const getSocket = () => socket;