import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Mic,
  MicOff,
  ShieldCheck,
  Ticket,
  UserPlus,
} from 'lucide-react';
import { Patient } from '../domain/Patient';
import { isSpeechRecognitionSupported, startNameDictation } from '../utils/speech';

interface PatientRegistrationCardProps {
  nextTokenNumber: number;
  lastRegisteredPatient: Patient | null;
  onRegister: (name: string, isEmergency: boolean) => boolean;
}

export const PatientRegistrationCard: React.FC<PatientRegistrationCardProps> = ({
  nextTokenNumber,
  lastRegisteredPatient,
  onRegister,
}) => {
  const [name, setName] = useState('');
  const [isEmergency, setIsEmergency] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [speechNotice, setSpeechNotice] = useState<string | null>(null);
  const stopDictationRef = useRef<(() => void) | null>(null);

  const speechSupported = isSpeechRecognitionSupported();

  useEffect(() => {
    return () => {
      if (stopDictationRef.current) {
        stopDictationRef.current();
      }
    };
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const succeeded = onRegister(name, isEmergency);
    if (succeeded) {
      setName('');
      setSpeechNotice(null);
    }
  };

  const handleVoiceInput = () => {
    if (isListening) {
      if (stopDictationRef.current) {
        stopDictationRef.current();
        stopDictationRef.current = null;
      }
      setIsListening(false);
      return;
    }

    setSpeechNotice(null);
    setIsListening(true);

    const stopFn = startNameDictation({
      onResult: (transcript) => {
        setName(transcript);
        setSpeechNotice(`Dictated: "${transcript}"`);
      },
      onError: (friendlyMessage) => {
        setSpeechNotice(friendlyMessage);
      },
      onEnd: () => {
        setIsListening(false);
        stopDictationRef.current = null;
      },
    });

    stopDictationRef.current = stopFn;
  };

  return (
    <section
      aria-labelledby="intake-heading"
      className="bg-[#0B152C] border border-slate-800/90 rounded-xl shadow-[0_4px_20px_rgba(2,6,23,0.4)] overflow-hidden"
    >
      <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-slate-800/90">
        <div>
          <h2 id="intake-heading" className="text-sm font-semibold text-white flex items-center gap-2">
            <UserPlus className="w-4 h-4 text-sky-400 shrink-0" aria-hidden="true" />
            <span>Patient Intake &amp; Token Generation</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Register walk-in or emergency triage cases
          </p>
        </div>
        <span className="font-mono text-xs font-semibold text-sky-400 tabular-nums whitespace-nowrap shrink-0">
          Next #{nextTokenNumber}
        </span>
      </div>

      <form onSubmit={handleSubmit} className="p-5 space-y-4">
        <div>
          <label
            htmlFor="patient-name-input"
            className="block text-xs font-medium text-slate-300 mb-1.5"
          >
            Patient Full Name
          </label>
          <div className="flex items-stretch gap-2">
            <input
              id="patient-name-input"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter patient full name..."
              className="flex-1 min-w-0 px-3.5 py-2.5 text-sm text-white bg-[#060D1E] border border-slate-800 rounded-lg placeholder:text-slate-500 focus:outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 transition-colors"
            />
            <button
              type="button"
              onClick={handleVoiceInput}
              title={
                speechSupported
                  ? 'Voice entry for patient name'
                  : 'Voice entry fallback info'
              }
              aria-label={isListening ? 'Stop voice entry' : 'Voice entry for patient name'}
              className={`inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 ${
                isListening
                  ? 'bg-rose-600 text-white border-rose-500 hover:bg-rose-700'
                  : 'bg-[#060D1E] text-slate-300 border-slate-800 hover:text-white hover:border-slate-700'
              }`}
            >
              {isListening ? (
                <>
                  <MicOff className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Listening</span>
                </>
              ) : (
                <>
                  <Mic className="w-4 h-4 text-sky-400 shrink-0" aria-hidden="true" />
                  <span>Voice</span>
                </>
              )}
            </button>
          </div>

          {speechNotice && (
            <p
              role="status"
              className="text-[11px] font-medium text-sky-300 bg-sky-500/10 border border-sky-500/25 rounded-lg px-2.5 py-1.5 mt-2"
            >
              {speechNotice}
            </p>
          )}
        </div>

        <div>
          <span className="block text-xs font-medium text-slate-300 mb-1.5">
            Priority Classification
          </span>
          <div
            role="radiogroup"
            aria-label="Priority classification"
            className="grid grid-cols-2 gap-2.5"
          >
            <button
              type="button"
              role="radio"
              aria-checked={!isEmergency}
              onClick={() => setIsEmergency(false)}
              className={`text-left p-3 rounded-lg border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 ${
                !isEmergency
                  ? 'bg-emerald-500/12 border-emerald-500/60 text-white'
                  : 'bg-[#060D1E] border-slate-800 text-slate-300 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold flex items-center gap-1.5">
                  <ShieldCheck
                    className={`w-3.5 h-3.5 shrink-0 ${
                      !isEmergency ? 'text-emerald-400' : 'text-slate-500'
                    }`}
                    aria-hidden="true"
                  />
                  <span>Normal OPD</span>
                </span>
              </div>
              <div className="text-[11px] text-slate-400 mt-1">
                Standard Queue
              </div>
            </button>

            <button
              type="button"
              role="radio"
              aria-checked={isEmergency}
              onClick={() => setIsEmergency(true)}
              className={`text-left p-3 rounded-lg border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-500 ${
                isEmergency
                  ? 'bg-rose-600/15 border-rose-500/70 text-white'
                  : 'bg-[#060D1E] border-slate-800 text-slate-300 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold flex items-center gap-1.5">
                  <AlertTriangle
                    className={`w-3.5 h-3.5 shrink-0 ${
                      isEmergency ? 'text-rose-400' : 'text-slate-500'
                    }`}
                    aria-hidden="true"
                  />
                  <span>Emergency</span>
                </span>
              </div>
              <div className="text-[11px] text-slate-400 mt-1">
                Immediate Priority
              </div>
            </button>
          </div>
        </div>

        <button
          type="submit"
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold bg-sky-500 text-slate-950 hover:bg-sky-400 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
        >
          <Ticket className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Generate Token &amp; Enqueue</span>
        </button>
      </form>

      {lastRegisteredPatient && (
        <div
          aria-live="polite"
          className="px-5 py-3.5 bg-[#060D1E]/75 border-t border-slate-800/90 flex items-center justify-between gap-3"
        >
          <div className="min-w-0">
            <div className="text-[11px] font-medium text-slate-400">
              Latest Issued Token
            </div>
            <div className="text-xs font-semibold text-white truncate mt-0.5">
              {lastRegisteredPatient.getName()} · {lastRegisteredPatient.getPriorityLabel()}
            </div>
          </div>
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md font-mono text-xs font-bold tabular-nums border shrink-0 ${
              lastRegisteredPatient.getPriorityLabel() === 'Emergency'
                ? 'bg-rose-500/15 text-rose-300 border-rose-500/40'
                : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
            }`}
          >
            {lastRegisteredPatient.getFormattedToken()}
          </span>
        </div>
      )}
    </section>
  );
};
