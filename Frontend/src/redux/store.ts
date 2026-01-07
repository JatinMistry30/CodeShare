import { configureStore } from '@reduxjs/toolkit';
import editorReducer from './slices/editorSlice';
import sessionReducer from './slices/sessionSlice';

export const store = configureStore({
  reducer: {
    editor: editorReducer,
    session: sessionReducer
  }
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;