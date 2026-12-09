import React, { useMemo, useState } from 'react';
import { AlertTriangle, ListOrdered, RefreshCw, ShieldCheck } from 'lucide-react';
import { Patient } from '../domain/Patient';

type QueueFilter = 'all' | 'emergency' | 'normal';

interface WaitingQueueTableCardProps {
  waitingPatients: Patient[];
  isHighlighted: boolean;
  onDisplayWaitingQueue: () => void;
}

export const WaitingQueueTableCard: React.FC<WaitingQueueTableCardProps> = ({
  waitingPatients,
  isHighlighted,
  onDisplayWaitingQueue,
}) => {
  const [filter, setFilter] = useState<QueueFilter>('all');

  const emergencyCount = waitingPatients.filter(
    (p) => p.getPriorityLabel() === 'Emergency'
  ).length;
  const normalCount = waitingPatients.length - emergencyCount;

  const nextTokenInQueue =
    waitingPatients.length > 0 ? waitingPatients[0].getTokenNumber() : null;

  const indexedPatients = useMemo(() => {
    const withPosition = waitingPatients.map((patient, idx) => ({
      patient,
      queuePosition: idx + 1,
    }));

    if (filter === 'emergency') {
      return withPosition.filter(
        (item) => item.patient.getPriorityLabel() === 'Emergency'
      );
    }
    if (filter === 'normal') {
      return withPosition.filter(
        (item) => item.patient.getPriorityLabel() === 'Normal'
      );
    }
    return withPosition;
  }, [waitingPatients, filter]);

  return (
    <section
      aria-labelledby="waiting-queue-heading"
      className={`bg-[#0B152C] border rounded-xl shadow-[0_4px_20px_rgba(2,6,23,0.4)] transition-colors duration-200 overflow-hidden ${
        isHighlighted ? 'border-sky-500/70' : 'border-slate-800/90'
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4 border-b border-slate-800/90">
        <div>
          <h2 id="waiting-queue-heading" className="text-sm font-semibold text-white flex items-center gap-2">
            <ListOrdered className="w-4 h-4 text-sky-400 shrink-0" aria-hidden="true" />
            <span>Live Triage Waiting Queue</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5 tabular-nums">
            {waitingPatients.length} total · {emergencyCount} Emergency · {normalCount} Normal
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {/* Filter Pill */}
          <div
            role="tablist"
            aria-label="Filter waiting queue"
            className="inline-flex items-center p-0.5 bg-[#060D1E] border border-slate-800 rounded-lg"
          >
            <button
              type="button"
              role="tab"
              aria-selected={filter === 'all'}
              onClick={() => setFilter('all')}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                filter === 'all'
                  ? 'bg-slate-800 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              All ({waitingPatients.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={filter === 'emergency'}
              onClick={() => setFilter('emergency')}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                filter === 'emergency'
                  ? 'bg-rose-600/25 text-rose-300'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Emergency ({emergencyCount})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={filter === 'normal'}
              onClick={() => setFilter('normal')}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                filter === 'normal'
                  ? 'bg-emerald-600/25 text-emerald-300'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Normal ({normalCount})
            </button>
          </div>

          <button
            type="button"
            onClick={onDisplayWaitingQueue}
            title="Refresh and log waiting queue order"
            aria-label="Refresh waiting queue"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-800 bg-[#060D1E] text-slate-300 hover:text-white hover:border-slate-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500"
          >
            <RefreshCw className="w-3.5 h-3.5 text-sky-400 shrink-0" aria-hidden="true" />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {waitingPatients.length === 0 ? (
        <div className="px-6 py-12 text-center">
          <div className="mx-auto w-10 h-10 rounded-lg bg-[#060D1E] border border-slate-800 flex items-center justify-center text-slate-400 mb-3">
            <ListOrdered className="w-5 h-5" aria-hidden="true" />
          </div>
          <h3 className="text-sm font-semibold text-white">No Patients Waiting</h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto mt-1 leading-relaxed">
            Register a patient on the left intake panel or run the 6-Step Clinical Demo Protocol below.
          </p>
        </div>
      ) : indexedPatients.length === 0 ? (
        <div className="px-6 py-10 text-center text-xs text-slate-400">
          No patients match the selected priority filter.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800/90 bg-[#060D1E]/70 text-[11px] font-semibold text-slate-400">
                <th scope="col" className="py-2.5 pl-5 pr-3 w-24">
                  Queue Pos
                </th>
                <th scope="col" className="py-2.5 px-3 w-28">
                  Token ID
                </th>
                <th scope="col" className="py-2.5 px-3">
                  Patient Name
                </th>
                <th scope="col" className="py-2.5 px-3 w-44">
                  Priority Classification
                </th>
                <th scope="col" className="py-2.5 px-3 text-right w-28">
                  Arrival Order
                </th>
                <th scope="col" className="py-2.5 pl-3 pr-5 text-right w-28">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70 text-sm">
              {indexedPatients.map(({ patient, queuePosition }) => {
                const isEmergency = patient.getPriorityLabel() === 'Emergency';
                const isNextUp = patient.getTokenNumber() === nextTokenInQueue;
                return (
                  <tr
                    key={patient.getTokenNumber()}
                    className={`transition-colors ${
                      isHighlighted
                        ? 'bg-sky-500/10'
                        : isNextUp
                        ? 'bg-slate-800/35 hover:bg-slate-800/55'
                        : 'hover:bg-slate-800/30'
                    }`}
                  >
                    <td className="py-3 pl-5 pr-3 font-mono text-xs font-semibold text-slate-400 tabular-nums">
                      #{queuePosition}
                    </td>
                    <td className="py-3 px-3">
                      <span className="font-mono text-xs font-bold text-sky-400 tabular-nums">
                        {patient.getFormattedToken()}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-sm font-semibold text-white">
                      {patient.getName()}
                    </td>
                    <td className="py-3 px-3">
                      {isEmergency ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-xs font-semibold bg-rose-500/15 text-rose-300 border border-rose-500/35 whitespace-nowrap">
                          <AlertTriangle className="w-3 h-3 shrink-0" aria-hidden="true" />
                          <span>Emergency</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-xs font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/35 whitespace-nowrap">
                          <ShieldCheck className="w-3 h-3 shrink-0" aria-hidden="true" />
                          <span>Normal</span>
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-xs text-slate-300 tabular-nums">
                      #{patient.getArrivalSequence()}
                    </td>
                    <td className="py-3 pl-3 pr-5 text-right">
                      {isNextUp ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold bg-sky-500/15 text-sky-300 border border-sky-500/35 whitespace-nowrap">
                          Next Up
                        </span>
                      ) : (
                        <span className="text-xs text-slate-400">Waiting</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};
