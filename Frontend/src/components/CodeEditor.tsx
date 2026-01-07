import Editor from "@monaco-editor/react";
import { useDispatch, useSelector } from "react-redux";
import { editorActions } from "../redux/slices/editorSlice";
import {
  sendCodeUpdate,
  sendCursorPosition,
  sendLanguageChange,
} from "../services/socketService";
import type { RootState } from "../redux/store";

interface CodeEditorProps {
  userColor?: string;
}

export const CodeEditor = ({ userColor = "#4ECDC4" }: CodeEditorProps) => {
  const dispatch = useDispatch();
  const { code, language } = useSelector((state: RootState) => state.editor);

  const handleCodeChange = (value: string | undefined) => {
    if (value !== undefined) {
      dispatch(editorActions.setCode(value));
      sendCodeUpdate(value);
    }
  };

  const handleLanguageChange = (newLanguage: string) => {
    dispatch(editorActions.setLanguage(newLanguage));
    sendLanguageChange(newLanguage);
  };

  const handleEditorMount = (editor: any) => {
    // Get cursor position on every change
    editor.onDidChangeCursorPosition((e: any) => {
      const { lineNumber, column } = e.position;

      // Send precise line tracking (like Google Docs)
      sendCursorPosition(
        {
          line: lineNumber - 1, // 0-based
          column: column - 1,
        },
        userColor
      );
    });

    // Also send on selection change
    editor.onDidChangeCursorSelection((e: any) => {
      const { lineNumber } = e.selection.positionLineNumber;

      sendCursorPosition(
        {
          line: lineNumber - 1,
          column: 0,
        },
        userColor
      );
    });
  };

  return (
    <div className="flex flex-col h-full">
      {/* Language Selector */}
      <div className="bg-gray-800 border-b border-gray-700 p-4 flex items-center gap-4">
        <label className="text-white font-semibold">Language:</label>
        <select
          value={language}
          onChange={(e) => handleLanguageChange(e.target.value)}
          className="bg-gray-700 text-white px-3 py-2 rounded cursor-pointer hover:bg-gray-600"
        >
          <option value="javascript">JavaScript</option>
          <option value="python">Python</option>
          <option value="java">Java</option>
          <option value="cpp">C++</option>
          <option value="csharp">C#</option>
          <option value="go">Go</option>
          <option value="rust">Rust</option>
          <option value="typescript">TypeScript</option>
          <option value="sql">SQL</option>
          <option value="html">HTML</option>
        </select>
      </div>

      {/* Monaco Editor */}
      <div className="flex-1">
        <Editor
          height="100%"
          language={language}
          value={code}
          onChange={handleCodeChange}
          onMount={handleEditorMount}
          theme="vs-dark"
          options={{
            minimap: { enabled: false },
            fontSize: 14,
            fontFamily: "Fira Code, monospace",
            lineNumbers: "on",
            scrollBeyondLastLine: false,
            automaticLayout: true,
          }}
        />
      </div>
    </div>
  );
};
