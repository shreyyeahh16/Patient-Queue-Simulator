import React, { useMemo, useState } from 'react';
import { Check, ChevronDown, ChevronUp, Code2, Copy, FileCode2 } from 'lucide-react';
import { JAVA_SOURCE_FILES, JavaSourceFile } from '../data/javaSourceFiles';

type TokenKind = 'keyword' | 'type' | 'string' | 'comment' | 'number' | 'annotation' | 'plain';

interface HighlightToken {
  text: string;
  kind: TokenKind;
}

const JAVA_KEYWORDS = new Set([
  'public',
  'private',
  'protected',
  'abstract',
  'class',
  'extends',
  'implements',
  'final',
  'static',
  'void',
  'return',
  'new',
  'this',
  'super',
  'throws',
  'throw',
  'try',
  'catch',
  'if',
  'else',
  'for',
  'import',
  'boolean',
  'int',
  'long',
  'true',
  'false',
  'null',
]);

const JAVA_TYPES = new Set([
  'Patient',
  'NormalPatient',
  'EmergencyPatient',
  'PatientQueue',
  'HospitalManagement',
  'MainFrame',
  'InvalidPatientException',
  'EmptyQueueException',
  'Exception',
  'String',
  'Integer',
  'Long',
  'List',
  'ArrayList',
  'PriorityQueue',
  'Comparator',
  'Object',
  'JFrame',
  'JPanel',
  'JTextField',
  'JComboBox',
  'JLabel',
  'JButton',
  'JTable',
  'DefaultTableModel',
  'JTextArea',
  'JScrollPane',
  'JOptionPane',
  'BorderLayout',
  'FlowLayout',
  'SwingUtilities',
]);

function tokenizeJavaLine(line: string): HighlightToken[] {
  const tokens: HighlightToken[] = [];
  let i = 0;

  while (i < line.length) {
    if (line[i] === '/' && line[i + 1] === '/') {
      tokens.push({ text: line.slice(i), kind: 'comment' });
      break;
    }

    if (line[i] === '@') {
      let j = i + 1;
      while (j < line.length && /[A-Za-z0-9_]/.test(line[j])) {
        j++;
      }
      tokens.push({ text: line.slice(i, j), kind: 'annotation' });
      i = j;
      continue;
    }

    if (line[i] === '"') {
      let j = i + 1;
      while (j < line.length) {
        if (line[j] === '\\' && j + 1 < line.length) {
          j += 2;
        } else if (line[j] === '"') {
          j++;
          break;
        } else {
          j++;
        }
      }
      tokens.push({ text: line.slice(i, j), kind: 'string' });
      i = j;
      continue;
    }

    if (/[0-9]/.test(line[i]) && (i === 0 || !/[A-Za-z0-9_]/.test(line[i - 1]))) {
      let j = i;
      while (j < line.length && /[0-9]/.test(line[j])) {
        j++;
      }
      tokens.push({ text: line.slice(i, j), kind: 'number' });
      i = j;
      continue;
    }

    if (/[A-Za-z_]/.test(line[i])) {
      let j = i;
      while (j < line.length && /[A-Za-z0-9_]/.test(line[j])) {
        j++;
      }
      const word = line.slice(i, j);
      if (JAVA_KEYWORDS.has(word)) {
        tokens.push({ text: word, kind: 'keyword' });
      } else if (JAVA_TYPES.has(word)) {
        tokens.push({ text: word, kind: 'type' });
      } else {
        tokens.push({ text: word, kind: 'plain' });
      }
      i = j;
      continue;
    }

    let j = i + 1;
    while (
      j < line.length &&
      !/[A-Za-z0-9_"@]/.test(line[j]) &&
      !(line[j] === '/' && line[j + 1] === '/')
    ) {
      j++;
    }
    tokens.push({ text: line.slice(i, j), kind: 'plain' });
    i = j;
  }

  return tokens;
}

const TOKEN_CLASSES: Record<TokenKind, string> = {
  keyword: 'text-sky-300 font-medium',
  type: 'text-emerald-300',
  string: 'text-amber-300',
  comment: 'text-slate-400 italic',
  number: 'text-rose-300',
  annotation: 'text-violet-300',
  plain: 'text-slate-100',
};

const CORE_SIX_CLASS_IDS = new Set([
  'patient',
  'normal-patient',
  'emergency-patient',
  'patient-queue',
  'hospital-management',
  'main-frame',
]);

interface JavaCodeViewerProps {
  embedded?: boolean;
}

export const JavaCodeViewer: React.FC<JavaCodeViewerProps> = ({ embedded = false }) => {
  const coreClasses = useMemo(
    () => JAVA_SOURCE_FILES.filter((f) => CORE_SIX_CLASS_IDS.has(f.id)),
    []
  );
  const exceptionFile = useMemo(
    () => JAVA_SOURCE_FILES.find((f) => f.id === 'exceptions'),
    []
  );

  const [selectedId, setSelectedId] = useState<string>(coreClasses[0].id);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showExceptions, setShowExceptions] = useState<boolean>(false);

  const activeFile: JavaSourceFile = useMemo(
    () => coreClasses.find((f) => f.id === selectedId) ?? coreClasses[0],
    [coreClasses, selectedId]
  );

  const lines = useMemo(() => activeFile.code.split('\n'), [activeFile.code]);

  const handleCopy = async (file: JavaSourceFile) => {
    try {
      await navigator.clipboard.writeText(file.code);
      setCopiedId(file.id);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === file.id ? null : prev));
      }, 1800);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = file.code;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopiedId(file.id);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === file.id ? null : prev));
      }, 1800);
    }
  };

  return (
    <section aria-label="Java OOP and MainFrame Code" className="space-y-6">
      <div
        className={
          embedded
            ? 'space-y-1'
            : 'bg-[#0E1C3D]/90 backdrop-blur-md border border-sky-400/20 rounded-2xl p-6 shadow-[0_8px_24px_rgba(2,6,23,0.45)]'
        }
      >
        {!embedded && (
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-5 border-b border-sky-400/15">
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Code2 className="w-5 h-5 text-sky-400 shrink-0" aria-hidden="true" />
                <span>Java OOP &amp; MainFrame Reference Implementation</span>
              </h2>
              <p className="text-xs text-slate-300 mt-1">
                Complete Java source files covering Inheritance, Polymorphism, Encapsulation, PriorityQueue ordering, and Exception Handling.
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs text-sky-300 font-semibold shrink-0">
              <span>6 Core Java Files</span>
              <span aria-hidden="true">·</span>
              <span className="text-slate-300">Java SE / Swing</span>
            </div>
          </div>
        )}

        {/* File Tabs */}
        <div
          role="tablist"
          aria-label="Java class source files"
          className={`flex flex-wrap items-center gap-2 pb-4 ${embedded ? 'pt-1' : 'pt-5'}`}
        >
          {coreClasses.map((file) => {
            const isActive = file.id === activeFile.id;
            return (
              <button
                key={file.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setSelectedId(file.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 ${
                  isActive
                    ? 'bg-sky-500 text-slate-950 shadow-[0_2px_12px_rgba(56,189,248,0.35)]'
                    : 'bg-[#07112B] text-slate-300 border border-sky-400/20 hover:bg-sky-500/15 hover:text-white'
                }`}
              >
                <FileCode2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span className="font-mono">{file.fileName}</span>
              </button>
            );
          })}
        </div>

        {/* Active File Metadata & Copy Action */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-4 px-5 bg-[#07112B] border border-sky-400/20 rounded-t-xl">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300">
              <span className="font-mono font-bold text-white text-sm">
                {activeFile.fileName}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-semibold text-sky-300">{activeFile.oopConcept}</span>
            </div>
            <p className="text-xs text-slate-300 mt-1">{activeFile.summary}</p>
          </div>
          <button
            type="button"
            onClick={() => handleCopy(activeFile)}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold border border-sky-400/35 bg-sky-500/15 text-sky-200 hover:bg-sky-500/25 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
          >
            {copiedId === activeFile.id ? (
              <>
                <Check className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                <span className="text-emerald-300">Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Copy {activeFile.fileName}</span>
              </>
            )}
          </button>
        </div>

        {/* Syntax-Highlighted Code Block */}
        <div className="bg-[#040814] text-slate-100 rounded-b-xl border-x border-b border-sky-400/20 overflow-x-auto">
          <pre className="p-4 text-[13px] leading-6 font-mono">
            <code>
              {lines.map((line, idx) => {
                const tokens = tokenizeJavaLine(line);
                return (
                  <div
                    key={idx}
                    className="flex hover:bg-sky-500/10 px-2 rounded transition-colors"
                  >
                    <span
                      aria-hidden="true"
                      className="select-none w-10 shrink-0 text-right pr-4 text-slate-600 tabular-nums"
                    >
                      {idx + 1}
                    </span>
                    <span className="whitespace-pre">
                      {tokens.length === 0
                        ? ' '
                        : tokens.map((tok, tIdx) => (
                            <span key={tIdx} className={TOKEN_CLASSES[tok.kind]}>
                              {tok.text}
                            </span>
                          ))}
                    </span>
                  </div>
                );
              })}
            </code>
          </pre>
        </div>

        {/* Custom Exceptions Companion */}
        {exceptionFile && (
          <div className="mt-5 pt-5 border-t border-sky-400/15">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-white">
                  Custom Domain Exceptions
                </h3>
                <p className="text-xs text-slate-300 mt-0.5">
                  <span className="font-mono font-semibold text-rose-300">
                    InvalidPatientException.java
                  </span>{' '}
                  &amp;{' '}
                  <span className="font-mono font-semibold text-rose-300">
                    EmptyQueueException.java
                  </span>
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleCopy(exceptionFile)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border border-sky-400/25 bg-[#07112B] text-slate-200 hover:bg-sky-500/15 transition-colors whitespace-nowrap cursor-pointer"
                >
                  {copiedId === exceptionFile.id ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                      <span className="text-emerald-300">Copied Exceptions</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-sky-300" aria-hidden="true" />
                      <span>Copy Exceptions</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setShowExceptions((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-rose-500/15 text-rose-300 border border-rose-400/35 hover:bg-rose-500/25 transition-colors whitespace-nowrap cursor-pointer"
                >
                  <span>{showExceptions ? 'Hide Exceptions' : 'View Exceptions'}</span>
                  {showExceptions ? (
                    <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            {showExceptions && (
              <div className="mt-4 bg-[#040814] text-slate-100 rounded-xl border border-sky-400/20 overflow-x-auto">
                <pre className="p-4 text-[13px] leading-6 font-mono">
                  <code>
                    {exceptionFile.code.split('\n').map((line, idx) => {
                      const tokens = tokenizeJavaLine(line);
                      return (
                        <div key={idx} className="flex px-2">
                          <span
                            aria-hidden="true"
                            className="select-none w-10 shrink-0 text-right pr-4 text-slate-600 tabular-nums"
                          >
                            {idx + 1}
                          </span>
                          <span className="whitespace-pre">
                            {tokens.length === 0
                              ? ' '
                              : tokens.map((tok, tIdx) => (
                                  <span key={tIdx} className={TOKEN_CLASSES[tok.kind]}>
                                    {tok.text}
                                  </span>
                                ))}
                          </span>
                        </div>
                      );
                    })}
                  </code>
                </pre>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
