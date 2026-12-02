import React, { useState } from 'react';
import Editor from '@monaco-editor/react';
import { Info, Loader2, Play, RotateCcw } from 'lucide-react';
import { Language } from '../types';
import { useApp } from '../context/AppContext';

const PLAYGROUND_TEMPLATES: Record<Language, string> = {
  java: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String name = sc.hasNextLine() ? sc.nextLine() : "World";
        System.out.println("Hello, " + name + " from DevArena Java!");
    }
}`,
  python: `import sys
name = sys.stdin.read().strip() or "World"
print(f"Hello, {name} from DevArena Python!")`,
  c: `#include <stdio.h>
int main() {
    printf("Hello from DevArena C!\\n");
    return 0;
}`,
  cpp: `#include <iostream>
using namespace std;
int main() {
    cout << "Hello from DevArena C++!" << endl;
    return 0;
}`,
  javascript: `console.log("Hello from DevArena JavaScript!");`,
};

export const CodePlaygroundPage: React.FC = () => {
  const { showToast } = useApp();
  const [language, setLanguage] = useState<Language>('java');
  const [code, setCode] = useState(PLAYGROUND_TEMPLATES.java);
  const [stdin, setStdin] = useState('Demo Student');
  const [output, setOutput] = useState('');
  const [running, setRunning] = useState(false);

  const handleRun = () => {
    setRunning(true);
    setTimeout(() => {
      setRunning(false);
      if (!code.trim()) {
        setOutput('Compilation Error: Empty source file.');
        return;
      }
      const inputEcho = stdin.trim() || 'World';
      setOutput(
        `[Simulated ${language.toUpperCase()} Output]\nHello, ${inputEcho} from DevArena ${language.toUpperCase()}!\n\nExecution finished in 16 ms (Simulated)`
      );
      showToast('Code Executed (Simulated)', undefined, 'success');
    }, 550);
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            Online Code Playground
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Write and test quick snippets in Java, Python, C, C++, or JavaScript.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 text-xs text-blue-700 dark:text-blue-300">
          <Info className="w-4 h-4 shrink-0" />
          Simulated local execution (no remote server)
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-4 h-[calc(100vh-14rem)] min-h-[520px]">
        <div className="lg:col-span-8 rounded-2xl border border-slate-800 bg-slate-950 overflow-hidden flex flex-col">
          <div className="px-4 py-2.5 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
            <select
              value={language}
              onChange={(e) => {
                const l = e.target.value as Language;
                setLanguage(l);
                setCode(PLAYGROUND_TEMPLATES[l]);
              }}
              className="rounded-lg bg-slate-800 border border-slate-700 text-slate-100 text-xs font-semibold px-3 py-1.5"
            >
              <option value="java">Java 21</option>
              <option value="python">Python 3.12</option>
              <option value="c">C (GCC)</option>
              <option value="cpp">C++20</option>
              <option value="javascript">JavaScript</option>
            </select>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setCode(PLAYGROUND_TEMPLATES[language])}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
              <button
                disabled={running}
                onClick={handleRun}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold cursor-pointer"
              >
                {running ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Play className="w-3.5 h-3.5" />
                )}
                Run Code
              </button>
            </div>
          </div>

          <div className="flex-1">
            <Editor
              height="100%"
              language={language === 'cpp' ? 'cpp' : language}
              theme="vs-dark"
              value={code}
              onChange={(v) => setCode(v ?? '')}
              options={{
                fontSize: 13.5,
                fontFamily: "'JetBrains Mono', monospace",
                minimap: { enabled: false },
                automaticLayout: true,
              }}
            />
          </div>
        </div>

        <div className="lg:col-span-4 flex flex-col gap-4">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex-1 flex flex-col">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
              Custom Input (STDIN)
            </label>
            <textarea
              value={stdin}
              onChange={(e) => setStdin(e.target.value)}
              className="flex-1 w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3 font-mono text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter custom input..."
            />
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4 flex-1 flex flex-col text-slate-100">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
              Simulated Output (STDOUT)
            </span>
            <pre className="flex-1 overflow-auto font-mono text-xs text-emerald-300 whitespace-pre-wrap">
              {output || 'Click "Run Code" to see simulated output...'}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};
