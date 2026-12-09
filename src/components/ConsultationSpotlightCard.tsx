import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Clock,
  Eye,
  ShieldCheck,
  Stethoscope,
} from 'lucide-react';
import { Patient } from '../domain/Patient';

interface ConsultationSpotlightCardProps {
  currentConsultation: Patient | null;
  previewNextPatient: Patient | null;
  totalServed: number;
  onDisplayNext: () => void;
  onCallNext: () => void;
}

function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const ConsultationSpotlightCard: React.FC<ConsultationSpotlightCardProps> = ({
  currentConsultation,
  previewNextPatient,
  totalServed,
  onDisplayNext,
  onCallNext,
}) => {
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const activeToken = currentConsultation?.getTokenNumber() ?? null;

  useEffect(() => {
    setElapsedSeconds(0);
    if (activeToken === null) {
      return;
    }
    const intervalId = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => {
      window.clearInterval(intervalId);
    };
  }, [activeToken]);

  return (
    <section
      aria-labelledby="consultation-heading"
      className="bg-[#0B152C] border border-slate-800/90 rounded-xl shadow-[0_4px_20px_rgba(2,6,23,0.4)] overflow-hidden"
    >
      <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-slate-800/90">
        <div>
          <h2 id="consultation-heading" className="text-sm font-semibold text-white flex items-center gap-2">
            <Stethoscope className="w-4 h-4 text-amber-400 shrink-0" aria-hidden="true" />
            <span>Active Consultation Room</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Physician dispatch &amp; next-patient preview
          </p>
        </div>
        <span className="text-xs font-medium text-slate-400 tabular-nums whitespace-nowrap">
          {totalServed} completed
        </span>
      </div>

      <div className="p-5 space-y-4">
        {currentConsultation ? (
          <div className="p-4 rounded-lg bg-amber-500/10 border border-amber-500/35">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-xs font-semibold text-amber-300">
                  <span
                    className="w-2 h-2 rounded-full bg-amber-400 shrink-0"
                    aria-hidden="true"
                  />
                  <span>In Consultation</span>
                </div>
                <div className="text-base font-bold text-white truncate mt-1">
                  {currentConsultation.getName()}
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300 mt-1.5">
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold border ${
                      currentConsultation.getPriorityLabel() === 'Emergency'
                        ? 'bg-rose-500/15 text-rose-300 border-rose-500/40'
                        : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
                    }`}
                  >
                    {currentConsultation.getPriorityLabel()}
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono text-xs text-amber-200 tabular-nums">
                    <Clock className="w-3 h-3 text-amber-400" aria-hidden="true" />
                    {formatDuration(elapsedSeconds)}
                  </span>
                </div>
              </div>
              <span className="font-mono text-base font-bold tabular-nums px-2.5 py-1 rounded-md bg-amber-500 text-slate-950 shrink-0">
                {currentConsultation.getFormattedToken()}
              </span>
            </div>
          </div>
        ) : (
          <div className="p-4 rounded-lg bg-[#060D1E] border border-slate-800 text-center">
            <p className="text-xs font-medium text-slate-300">
              Room Available · No Active Patient
            </p>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Call next patient from the triage queue to start consultation.
            </p>
          </div>
        )}

        {/* Next in Line Preview */}
        <div className="pt-3 border-t border-slate-800/90">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-xs font-medium text-slate-400">Next in Queue</span>
            {previewNextPatient && (
              <span className="font-mono text-xs font-semibold text-sky-400 tabular-nums">
                {previewNextPatient.getFormattedToken()}
              </span>
            )}
          </div>

          {previewNextPatient ? (
            <div className="flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg bg-[#060D1E] border border-slate-800">
              <div className="min-w-0">
                <div className="text-xs font-semibold text-white truncate">
                  {previewNextPatient.getName()}
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5 tabular-nums">
                  Arrival #{previewNextPatient.getArrivalSequence()}
                </div>
              </div>
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold border shrink-0 ${
                  previewNextPatient.getPriorityLabel() === 'Emergency'
                    ? 'bg-rose-500/15 text-rose-300 border-rose-500/40'
                    : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
                }`}
              >
                {previewNextPatient.getPriorityLabel() === 'Emergency' ? (
                  <AlertTriangle className="w-3 h-3 shrink-0" aria-hidden="true" />
                ) : (
                  <ShieldCheck className="w-3 h-3 shrink-0" aria-hidden="true" />
                )}
                <span>{previewNextPatient.getPriorityLabel()}</span>
              </span>
            </div>
          ) : (
            <div className="px-3 py-2.5 rounded-lg bg-[#060D1E] border border-slate-800 text-xs text-slate-400">
              No patients waiting in queue.
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
          <button
            type="button"
            onClick={onDisplayNext}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-lg text-xs font-semibold border border-slate-700 bg-[#060D1E] text-slate-200 hover:bg-slate-800 hover:text-white transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500"
          >
            <Eye className="w-3.5 h-3.5 text-sky-400 shrink-0" aria-hidden="true" />
            <span>Preview Next Patient</span>
          </button>
          <button
            type="button"
            onClick={onCallNext}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-lg text-xs font-semibold bg-amber-500 text-slate-950 hover:bg-amber-400 transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
          >
            <span>Call Next Patient</span>
            <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
};
