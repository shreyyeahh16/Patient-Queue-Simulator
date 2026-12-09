import React, { useEffect } from 'react';
import { Code2, X } from 'lucide-react';
import { JavaCodeViewer } from './JavaCodeViewer';

interface JavaCodeDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const JavaCodeDrawer: React.FC<JavaCodeDrawerProps> = ({ isOpen, onClose }) => {
  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="java-drawer-title"
      className="fixed inset-0 z-50 flex justify-end"
    >
      {/* Translucent Backdrop */}
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 bg-[#030712]/75 backdrop-blur-xs transition-opacity"
      />

      {/* Slide-Over Panel */}
      <div className="relative z-10 w-full max-w-4xl h-full bg-[#09142E] border-l border-sky-400/25 shadow-[-20px_0_50px_rgba(2,6,23,0.75)] flex flex-col">
        {/* Drawer Header */}
        <div className="flex items-center justify-between gap-4 px-6 py-4 bg-[#050B1A]/90 border-b border-sky-400/20 shrink-0">
          <div className="min-w-0">
            <h2
              id="java-drawer-title"
              className="text-base font-bold text-white flex items-center gap-2"
            >
              <Code2 className="w-5 h-5 text-sky-400 shrink-0" aria-hidden="true" />
              <span>Java OOP &amp; MainFrame Source Code</span>
            </h2>
            <p className="text-xs text-slate-300 mt-0.5 truncate">
              Patient, NormalPatient, EmergencyPatient, PatientQueue, HospitalManagement &amp; MainFrame
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Java source drawer"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-slate-800/80 border border-sky-400/25 text-slate-200 hover:text-white hover:border-sky-400/50 transition-colors shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
          >
            <X className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Close</span>
          </button>
        </div>

        {/* Scrollable Code Content */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6">
          <JavaCodeViewer embedded />
        </div>
      </div>
    </div>
  );
};
