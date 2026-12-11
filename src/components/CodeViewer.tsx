import React, { useState } from 'react';
import { Check, Copy, Download, Terminal } from 'lucide-react';
import { CodeTarget, SimulationParams } from '../types/simulation';
import { generateCode } from '../utils/codeGenerator';

interface CodeViewerProps {
  target: CodeTarget;
  onSelectTarget: (target: CodeTarget) => void;
  params: SimulationParams;
  syncWithSliders: boolean;
  onToggleSync: () => void;
  defaultParams: SimulationParams;
}

const TARGET_TABS: { id: CodeTarget; label: string }[] = [
  { id: 'tkinter', label: 'Python (Tkinter)' },
  { id: 'pygame', label: 'Python (Pygame)' },
  { id: 'turtle', label: 'Python (Turtle)' },
  { id: 'p5js', label: 'JS (p5.js)' },
];

const PYTHON_KEYWORDS = new Set([
  'import',
  'from',
  'as',
  'def',
  'global',
  'for',
  'in',
  'range',
  'if',
  'while',
  'True',
  'False',
  'None',
  'lambda',
  'return',
]);

const JS_KEYWORDS = new Set([
  'const',
  'let',
  'var',
  'function',
  'for',
  'return',
  'if',
  'else',
]);

function highlightLine(line: string, language: 'python' | 'javascript'): React.ReactNode[] {
  const commentMarker = language === 'python' ? '#' : '//';
  const commentIdx = line.indexOf(commentMarker);

  // Check comment is outside quotes
  let codePart = line;
  let commentPart = '';
  if (commentIdx !== -1) {
    const before = line.slice(0, commentIdx);
    const doubleQuotes = (before.match(/"/g) || []).length;
    const singleQuotes = (before.match(/'/g) || []).length;
    if (doubleQuotes % 2 === 0 && singleQuotes % 2 === 0) {
      codePart = before;
      commentPart = line.slice(commentIdx);
    }
  }

  const tokenRegex = /("(?:\\.|[^"])*"|'(?:\\.|[^'])*'|\b\d+(?:\.\d+)?\b|\b[A-Za-z_][A-Za-z0-9_]*\b)/g;
  const nodes: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  const keywords = language === 'python' ? PYTHON_KEYWORDS : JS_KEYWORDS;

  while ((match = tokenRegex.exec(codePart)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(
        <span key={`p-${lastIndex}`} className="text-slate-300">
          {codePart.slice(lastIndex, match.index)}
        </span>
      );
    }

    const token = match[0];
    let cls = 'text-slate-200';
    if (token.startsWith('"') || token.startsWith("'")) {
      cls = 'text-emerald-300';
    } else if (/^\d/.test(token)) {
      cls = 'text-sky-300';
    } else if (keywords.has(token)) {
      cls = 'text-rose-400 font-medium';
    } else if (
      ['math', 'tk', 'tkinter', 'pygame', 'turtle', 'sys', 'Math', 'PI', 'TAU'].includes(token)
    ) {
      cls = 'text-amber-300';
    } else if (
      ['sin', 'cos', 'tau', 'pi', 'int', 'max', 'round', 'range', 'fill', 'circle', 'create_oval', 'dot'].includes(
        token
      )
    ) {
      cls = 'text-violet-300';
    }

    nodes.push(
      <span key={`t-${match.index}`} className={cls}>
        {token}
      </span>
    );
    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < codePart.length) {
    nodes.push(
      <span key={`end-${lastIndex}`} className="text-slate-300">
        {codePart.slice(lastIndex)}
      </span>
    );
  }

  if (commentPart) {
    nodes.push(
      <span key="comment" className="text-slate-500 italic">
        {commentPart}
      </span>
    );
  }

  return nodes.length > 0 ? nodes : [<span key="empty">&nbsp;</span>];
}

export const CodeViewer: React.FC<CodeViewerProps> = ({
  target,
  onSelectTarget,
  params,
  syncWithSliders,
  onToggleSync,
  defaultParams,
}) => {
  const [copied, setCopied] = useState(false);

  const effectiveParams = syncWithSliders ? params : defaultParams;
  const generated = generateCode(target, effectiveParams);
  const lines = generated.code.split('\n');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(generated.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback copy via textarea if clipboard permission is blocked
      const textarea = document.createElement('textarea');
      textarea.value = generated.code;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleDownload = () => {
    const blob = new Blob([generated.code], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = generated.filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col rounded-xl border border-slate-800/90 bg-[#0D1117] overflow-hidden h-full">
      {/* Top Tab & Actions Bar */}
      <div className="flex flex-col gap-3 px-4 py-3 border-b border-slate-800/90 bg-[#111622]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1 p-1 rounded-lg bg-[#0B0E14] border border-slate-800/80 overflow-x-auto max-w-full">
            {TARGET_TABS.map((tab) => {
              const active = target === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onSelectTarget(tab.id)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                    active
                      ? 'bg-sky-500 text-slate-950'
                      : 'text-slate-400 hover:text-slate-100'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border border-slate-700/80 bg-slate-800/70 text-slate-100 hover:bg-slate-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 whitespace-nowrap shrink-0 min-h-[38px]"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                  <span>Copiado</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Copiar código</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-amber-400 text-slate-950 hover:bg-amber-300 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 whitespace-nowrap shrink-0 min-h-[38px]"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Baixar</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
          <div className="flex items-center gap-2 min-w-0">
            <Terminal className="w-3.5 h-3.5 text-slate-500 shrink-0" aria-hidden="true" />
            <span className="font-mono truncate text-slate-300">{generated.runCommand}</span>
          </div>

          <label className="inline-flex items-center gap-2 cursor-pointer select-none text-slate-300 hover:text-white">
            <input
              type="checkbox"
              checked={syncWithSliders}
              onChange={onToggleSync}
              className="h-4 w-4 rounded border-slate-700 bg-slate-900 accent-sky-500"
            />
            <span className="whitespace-nowrap">Sincronizar sliders</span>
          </label>
        </div>
      </div>

      {/* Code Area */}
      <div className="flex-1 overflow-auto max-h-[580px] p-4 font-mono text-[13px] leading-[1.6]">
        <table className="w-full border-collapse">
          <tbody>
            {lines.map((line, idx) => (
              <tr key={idx} className="hover:bg-slate-800/30">
                <td className="select-none pr-4 text-right text-slate-600 tabular-nums align-top w-8">
                  {idx + 1}
                </td>
                <td className="whitespace-pre text-slate-200">
                  {highlightLine(line, generated.language)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Install / Runtime Hint Footer */}
      <div className="px-4 py-2.5 border-t border-slate-800/90 bg-[#111622] flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
        <span>{generated.installHint}</span>
        <span className="font-mono tabular-nums text-slate-500">
          {lines.length} linhas · {generated.filename}
        </span>
      </div>
    </div>
  );
};
