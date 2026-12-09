import React from 'react';
import { Check, Play, RotateCcw, StepForward } from 'lucide-react';

export interface DemoStepDefinition {
  stepNumber: number;
  shortTitle: string;
  description: string;
}

export const DEMO_STEPS: DemoStepDefinition[] = [
  {
    stepNumber: 1,
    shortTitle: '1. Register 3 Patients',
    description: 'Register Patient A, Patient B, and Patient C as Normal OPD.',
  },
  {
    stepNumber: 2,
    shortTitle: '2. Show Tokens',
    description: 'Confirm sequential tokens #101, #102, and #103 generated.',
  },
  {
    stepNumber: 3,
    shortTitle: '3. Add Emergency',
    description: 'Register Emergency Patient D (Token #104, Priority 1).',
  },
  {
    stepNumber: 4,
    shortTitle: '4. View Queue',
    description: 'Display queue with Token #104 Emergency at Position #1.',
  },
  {
    stepNumber: 5,
    shortTitle: '5. Call Next',
    description: 'Call Token #104 Emergency into Active Consultation Room.',
  },
  {
    stepNumber: 6,
    shortTitle: '6. Updated Queue',
    description: 'Verify #101, #102, and #103 remain in FIFO arrival order.',
  },
];

interface DemoStepperBarProps {
  currentStep: number;
  isAutoRunning: boolean;
  onRunAutoDemo: () => void;
  onNextStep: () => void;
  onResetDemo: () => void;
}

export const DemoStepperBar: React.FC<DemoStepperBarProps> = ({
  currentStep,
  isAutoRunning,
  onRunAutoDemo,
  onNextStep,
  onResetDemo,
}) => {
  const activeStepDef =
    currentStep > 0 && currentStep <= DEMO_STEPS.length
      ? DEMO_STEPS[currentStep - 1]
      : null;

  return (
    <section
      aria-label="6-Step Clinical Demo Protocol"
      className="bg-[#0B152C] border border-slate-800/90 rounded-xl p-4 shadow-[0_4px_20px_rgba(2,6,23,0.4)]"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800/90">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs">
            <span className="font-semibold text-white">
              6-Step Clinical Demo Protocol
            </span>
            <span aria-hidden="true" className="text-slate-600">
              ·
            </span>
            <span className="font-mono text-sky-400 tabular-nums">
              {currentStep === 0 ? 'Idle (0/6)' : `Step ${currentStep}/6`}
            </span>
          </div>
          <p className="text-[11px] text-slate-400 mt-0.5 truncate">
            {activeStepDef
              ? activeStepDef.description
              : 'Execute the 6-step triage verification protocol interactively or via Auto-Run.'}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onNextStep}
            disabled={isAutoRunning || currentStep >= DEMO_STEPS.length}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-700 bg-[#060D1E] text-slate-200 hover:bg-slate-800 disabled:opacity-45 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500"
          >
            <StepForward className="w-3.5 h-3.5 text-sky-400 shrink-0" aria-hidden="true" />
            <span>Next Step</span>
          </button>

          <button
            type="button"
            onClick={onRunAutoDemo}
            disabled={isAutoRunning}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-sky-500 text-slate-950 hover:bg-sky-400 disabled:opacity-60 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
          >
            <Play className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{isAutoRunning ? 'Running...' : 'Auto-Run'}</span>
          </button>

          {currentStep > 0 && (
            <button
              type="button"
              onClick={onResetDemo}
              disabled={isAutoRunning}
              aria-label="Reset protocol"
              className="inline-flex items-center justify-center p-1.5 rounded-lg border border-slate-800 bg-[#060D1E] text-slate-400 hover:text-white hover:border-slate-700 disabled:opacity-45 transition-colors shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      <ol className="flex flex-wrap items-center gap-1.5 pt-3">
        {DEMO_STEPS.map((step, idx) => {
          const isCompleted =
            currentStep > step.stepNumber || (currentStep === 6 && step.stepNumber === 6);
          const isActive = currentStep === step.stepNumber;
          return (
            <React.Fragment key={step.stepNumber}>
              <li
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium border transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-sky-500/15 border-sky-500/50 text-sky-300'
                    : isCompleted
                    ? 'bg-emerald-500/10 border-emerald-500/35 text-emerald-300'
                    : 'bg-[#060D1E] border-slate-800 text-slate-400'
                }`}
              >
                {isCompleted && (
                  <Check className="w-3 h-3 text-emerald-400 shrink-0" aria-hidden="true" />
                )}
                <span>{step.shortTitle}</span>
              </li>
              {idx < DEMO_STEPS.length - 1 && (
                <span aria-hidden="true" className="text-slate-600 text-xs select-none">
                  →
                </span>
              )}
            </React.Fragment>
          );
        })}
      </ol>
    </section>
  );
};
