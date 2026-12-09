import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Info,
  ListFilter,
  Terminal,
} from 'lucide-react';
import { QueueLogEntry } from '../domain/MainFrame';

interface EventLogCardProps {
  logs: QueueLogEntry[];
}

export const EventLogCard: React.FC<EventLogCardProps> = ({ logs }) => {
  const [isExpanded, setIsExpanded] = useState(true);

  return (
    <section
      aria-labelledby="event-log-heading"
      className="bg-[#0B152C] border border-slate-800/90 rounded-xl shadow-[0_4px_20px_rgba(2,6,23,0.4)] overflow-hidden"
    >
      <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-b border-slate-800/90">
        <div className="min-w-0">
          <h2 id="event-log-heading" className="text-sm font-semibold text-white flex items-center gap-2">
            <Terminal className="w-4 h-4 text-sky-400 shrink-0" aria-hidden="true" />
            <span>System &amp; Exception Audit Log</span>
          </h2>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <span className="font-mono text-xs text-slate-400 tabular-nums">
            {logs.length} {logs.length === 1 ? 'entry' : 'entries'}
          </span>
          <button
            type="button"
            onClick={() => setIsExpanded((prev) => !prev)}
            aria-expanded={isExpanded}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium border border-slate-800 bg-[#060D1E] text-slate-300 hover:text-white hover:border-slate-700 transition-colors cursor-pointer"
          >
            <span>{isExpanded ? 'Collapse' : 'Expand'}</span>
            {isExpanded ? (
              <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {isExpanded && (
        <div className="max-h-56 overflow-y-auto divide-y divide-slate-800/70 bg-[#060D1E]/75">
          {logs.map((entry) => {
            const isException = entry.kind === 'EXCEPTION';
            const isCall = entry.kind === 'CALL';
            const isRegister = entry.kind === 'REGISTER';
            return (
              <div
                key={entry.id}
                className={`px-5 py-2.5 flex items-start justify-between gap-4 text-xs ${
                  isException ? 'bg-rose-950/35' : ''
                }`}
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  {isException ? (
                    <AlertCircle
                      className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                  ) : isCall ? (
                    <CheckCircle2
                      className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                  ) : isRegister ? (
                    <CheckCircle2
                      className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                  ) : entry.kind === 'QUEUE_DISPLAY' || entry.kind === 'PEEK' ? (
                    <ListFilter
                      className="w-3.5 h-3.5 text-sky-400 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                  ) : (
                    <Info
                      className="w-3.5 h-3.5 text-slate-500 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                  )}
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`font-semibold ${
                          isException ? 'text-rose-300 font-mono' : 'text-slate-200'
                        }`}
                      >
                        {entry.title}
                      </span>
                      {entry.tokenNumber !== undefined && (
                        <span className="font-mono font-semibold text-sky-400 tabular-nums">
                          #{entry.tokenNumber}
                        </span>
                      )}
                    </div>
                    <p
                      className={`mt-0.5 leading-relaxed ${
                        isException ? 'text-rose-200/90' : 'text-slate-400'
                      }`}
                    >
                      {entry.detail}
                    </p>
                  </div>
                </div>
                <time
                  dateTime={entry.timestamp}
                  className="font-mono text-[11px] text-slate-500 tabular-nums shrink-0 pt-0.5"
                >
                  {entry.timestamp}
                </time>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
