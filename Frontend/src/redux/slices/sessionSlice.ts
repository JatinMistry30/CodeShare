import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";

interface User {
    userId: string;
    username: string;
    cursor?: { line: number; column: number };
    isTyping?: boolean;
    color?: string;
}

interface SessionState {
    roomId: string | null;
    userId: string | null;
    username: string;
    isConnected: boolean;
    users: User[];
    sessionExpiry: number | null;
    typingUsers: string[];
    isCreator: boolean;
    creatorId: string | null;
}
const initialState: SessionState = {
    roomId: null,
    userId: null,
    username: 'Anonymous',
    isConnected: false,
    users: [],
    sessionExpiry: null,
    typingUsers: [],
    isCreator: false,
    creatorId: null,
};

const sessionSlice = createSlice({
    name: 'session',
    initialState,
    reducers: {
        setSession: (state, action: PayloadAction<{
            roomId: string;
            userId: string;
            username: string;
        }>) => {
            state.roomId = action.payload.roomId;
            state.userId = action.payload.userId;
            state.username = action.payload.username;
            state.sessionExpiry = 900; // 15 minutes
        },
        setConnected: (state, action: PayloadAction<boolean>) => {
            state.isConnected = action.payload;
        },
        setUsers: (state, action: PayloadAction<User[]>) => {
            state.users = action.payload;
        },
        addUser: (state, action: PayloadAction<User>) => {
            const exists = state.users.find(u => u.userId === action.payload.userId);
            if (!exists) {
                state.users.push(action.payload);
            }
        },
        removeUser: (state, action: PayloadAction<string>) => {
            state.users = state.users.filter(u => u.userId !== action.payload);
        },
        updateUserCursor: (state, action: PayloadAction<{
            userId: string;
            cursor: { line: number; column: number };
            color: string;
        }>) => {
            const user = state.users.find(u => u.userId === action.payload.userId);
            if (user) {
                user.cursor = action.payload.cursor;
                user.color = action.payload.color;
            }
        },
        setTypingUsers: (state, action: PayloadAction<string[]>) => {
            state.typingUsers = action.payload;
        },
        decrementExpiry: (state) => {
            if (state.sessionExpiry && state.sessionExpiry > 0) {
                state.sessionExpiry -= 1;
            }
        },
        clearSession: (state) => {
            state.roomId = null;
            state.userId = null;
            state.isConnected = false;
            state.users = [];
            state.sessionExpiry = null;
            state.typingUsers = [];
        },
        setCreator: (state, action: PayloadAction<string>) => {
            state.creatorId = action.payload;
            state.isCreator = state.userId === action.payload;
        }
    }
});

export default sessionSlice.reducer;
export const sessionActions = sessionSlice.actions;