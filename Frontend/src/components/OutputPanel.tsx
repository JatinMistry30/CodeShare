import { useSelector, useDispatch } from 'react-redux';
import { editorActions } from '../redux/slices/editorSlice';
import { executeCode } from '../services/codeExecutor';
import type { RootState } from '../redux/store';

export const OutputPanel = () => {
    const dispatch = useDispatch();
    const { code, language, output, error, isExecuting } = useSelector(
        (state: RootState) => state.editor
    );

    const handleExecute = async () => {
        dispatch(editorActions.setIsExecuting(true));

        try {
            const result = await executeCode(code, language);

            if (result.error) {
                dispatch(editorActions.setError(result.error));
            } else {
                dispatch(editorActions.setOutput(result.output));
            }
        } catch (err: any) {
            dispatch(editorActions.setError(err.message));
        } finally {
            dispatch(editorActions.setIsExecuting(false));
        }
    };

    const handleClear = () => {
        dispatch(editorActions.clearOutput());
    };

    return (
        <div className="flex flex-col h-full bg-gray-900 border-t border-gray-700">
            {/* Toolbar */}
            <div className="bg-gray-800 border-b border-gray-700 px-4 py-3 flex items-center gap-2">
                <button
                    onClick={handleExecute}
                    disabled={isExecuting}
                    className="bg-green-600 hover:bg-green-700 disabled:bg-gray-600 px-4 py-2 rounded text-white flex items-center gap-2 transition"
                >
                    {isExecuting ? (
                        <>
                            <span className="animate-spin">⚙️</span>
                            Running...
                        </>
                    ) : (
                        <>
                            Run Code
                        </>
                    )}
                </button>

                <button
                    onClick={handleClear}
                    disabled={!output && !error}
                    className="bg-gray-700 hover:bg-gray-600 disabled:bg-gray-800 px-4 py-2 rounded text-white transition"
                >
                    🗑️ Clear
                </button>

                <span className="text-xs text-gray-500 ml-auto">
                    {language === 'javascript' ? '✅ Executable' : '⚠️ Preview only'}
                </span>
            </div>

            {/* Output Area */}
            <div className="flex-1 overflow-auto p-4">
                {error ? (
                    <div className="text-red-400 font-mono text-sm whitespace-pre-wrap">
                        Error:
                        {error}
                    </div>
                ) : output ? (
                    <div className="text-green-400 font-mono text-sm whitespace-pre-wrap">
                        {output}
                    </div>
                ) : (
                    <div className="text-gray-500 text-sm">
                        Output will appear here. Click "Run Code" to execute.
                    </div>
                )}
            </div>
        </div>
    );
};
