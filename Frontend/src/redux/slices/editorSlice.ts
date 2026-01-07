import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";

interface EditorState {
    code: string;
    language: string;
    isExecuting: boolean;
    output: string;
    error: string;
}

const initialState: EditorState = {
    code: '',
    language: 'javascript',
    isExecuting: false,
    output: '',
    error: ''
};

const editorSlice = createSlice({
    name: 'editor',
    initialState,
    reducers: {
        setCode: (state, action: PayloadAction<string>) => {
            state.code = action.payload;
        },
        setLanguage: (state, action: PayloadAction<string>) => {
            state.language = action.payload;
        },
        setOutput: (state, action: PayloadAction<string>) => {
            state.output = action.payload;
            state.error = '';
        },
        setError: (state, action: PayloadAction<string>) => {
            state.error = action.payload;
            state.output = '';
        },
        setIsExecuting: (state, action: PayloadAction<boolean>) => {
            state.isExecuting = action.payload;
        },
        clearOutput: (state) => {
            state.output = '';
            state.error = '';
        }
    }
});

export default editorSlice.reducer;
export const editorActions = editorSlice.actions;