export const executeJavaScript = async (code: string): Promise<{ output: string; error?: string }> => {
    try {
        // Capture console output
        const logs: string[] = [];
        const originalLog = console.log;
        const originalError = console.error;
        const originalWarn = console.warn;

        console.log = (...args: any[]) => {
            logs.push(args.map(arg => {
                if (typeof arg === 'object') {
                    return JSON.stringify(arg, null, 2);
                }
                return String(arg);
            }).join(' '));
        };

        console.error = (...args: any[]) => {
            logs.push('ERROR: ' + args.map(arg => String(arg)).join(' '));
        };

        console.warn = (...args: any[]) => {
            logs.push('WARNING: ' + args.map(arg => String(arg)).join(' '));
        };

        // Execute code
        const result = eval(code);

        // Restore console
        console.log = originalLog;
        console.error = originalError;
        console.warn = originalWarn;

        // Add result if not undefined
        if (result !== undefined) {
            logs.push('Result: ' + (typeof result === 'object' ? JSON.stringify(result, null, 2) : String(result)));
        }

        return {
            output: logs.length > 0 ? logs.join('\n') : '(no output)'
        };
    } catch (error: any) {
        console.log = console.log;
        console.error = console.error;
        console.warn = console.warn;

        return {
            output: '',
            error: error.message || 'Unknown error'
        };
    }
};

export const executePython = async (code: string): Promise<{ output: string; error?: string }> => {
    // For now, show placeholder
    return {
        output: '',
        error: 'Python execution not yet supported. Only JavaScript can run in browser.'
    };
};

export const executeCode = async (code: string, language: string): Promise<{ output: string; error?: string }> => {
    if (language === 'javascript' || language === 'typescript') {
        return executeJavaScript(code);
    } else if (language === 'python') {
        return executePython(code);
    } else {
        return {
            output: '',
            error: `${language} execution not supported yet. Try JavaScript.`
        };
    }
};
