import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Code2,
  Info,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { ConsultationSpotlightCard } from './components/ConsultationSpotlightCard';
import { DemoStepperBar } from './components/DemoStepperBar';
import { EventLogCard } from './components/EventLogCard';
import { JavaCodeDrawer } from './components/JavaCodeDrawer';
import { PatientRegistrationCard } from './components/PatientRegistrationCard';
import { TriageEmblemLogo } from './components/TriageEmblemLogo';
import { WaitingQueueTableCard } from './components/WaitingQueueTableCard';
import { MainFrame, MainFrameSnapshot } from './domain/MainFrame';
import {
  isSpeechSynthesisSupported,
  speakAnnouncement,
  stopAllSpeech,
} from './utils/speech';

export function App() {
  const mainFrameRef = useRef<MainFrame | null>(null);
  if (!mainFrameRef.current) {
    mainFrameRef.current = new MainFrame();
  }

  const [snapshot, setSnapshot] = useState<MainFrameSnapshot>(() =>
    mainFrameRef.current!.getSnapshot()
  );
  const [isCodeDrawerOpen, setIsCodeDrawerOpen] = useState<boolean>(false);
  const [demoStep, setDemoStep] = useState<number>(0);
  const [isAutoRunningDemo, setIsAutoRunningDemo] = useState<boolean>(false);
  const [queueHighlighted, setQueueHighlighted] = useState<boolean>(false);
  const [voiceEnabled, setVoiceEnabled] = useState<boolean>(true);
  const [clockText, setClockText] = useState<string>(() =>
    new Date().toLocaleTimeString('en-US', {
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    })
  );

  const voiceEnabledRef = useRef<boolean>(voiceEnabled);
  voiceEnabledRef.current = voiceEnabled;

  const highlightTimerRef = useRef<number | null>(null);
  const demoTimersRef = useRef<number[]>([]);

  const clearDemoTimers = useCallback(() => {
    demoTimersRef.current.forEach((timerId) => window.clearTimeout(timerId));
    demoTimersRef.current = [];
  }, []);

  useEffect(() => {
    const clockInterval = window.setInterval(() => {
      setClockText(
        new Date().toLocaleTimeString('en-US', {
          hour12: false,
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        })
      );
    }, 1000);

    return () => {
      window.clearInterval(clockInterval);
      clearDemoTimers();
      stopAllSpeech();
      if (highlightTimerRef.current !== null) {
        window.clearTimeout(highlightTimerRef.current);
      }
    };
  }, [clearDemoTimers]);

  const triggerQueueHighlight = useCallback(() => {
    if (highlightTimerRef.current !== null) {
      window.clearTimeout(highlightTimerRef.current);
    }
    setQueueHighlighted(true);
    highlightTimerRef.current = window.setTimeout(() => {
      setQueueHighlighted(false);
    }, 1000);
  }, []);

  const handleToggleVoice = useCallback(() => {
    setVoiceEnabled((prev) => {
      const next = !prev;
      if (!next) {
        stopAllSpeech();
      } else {
        speakAnnouncement('Voice P A announcements enabled.', true);
      }
      return next;
    });
  }, []);

  const handleRegister = useCallback((name: string, isEmergency: boolean): boolean => {
    const result = mainFrameRef.current!.handleRegisterPatient(name, isEmergency);
    setSnapshot(result.snapshot);
    if (result.ok && result.patient) {
      speakAnnouncement(
        `Token ${result.patient.getTokenNumber()} generated for ${result.patient.getName()}, ${result.patient.getPriorityLabel()} priority`,
        voiceEnabledRef.current
      );
    }
    return result.ok;
  }, []);

  const handleDisplayNext = useCallback(() => {
    const result = mainFrameRef.current!.handleDisplayNextPatient();
    setSnapshot(result.snapshot);
  }, []);

  const handleCallNext = useCallback(() => {
    const result = mainFrameRef.current!.handleCallNextPatient();
    setSnapshot(result.snapshot);
    if (result.ok && result.patient) {
      speakAnnouncement(
        `Calling Token ${result.patient.getTokenNumber()}, ${result.patient.getName()}, ${result.patient.getPriorityLabel()} priority, to consultation room`,
        voiceEnabledRef.current
      );
    }
  }, []);

  const handleDisplayWaitingQueue = useCallback(() => {
    const nextSnapshot = mainFrameRef.current!.handleDisplayWaitingQueue();
    setSnapshot(nextSnapshot);
    triggerQueueHighlight();
  }, [triggerQueueHighlight]);

  const handleDismissAlert = useCallback(() => {
    setSnapshot(mainFrameRef.current!.handleDismissAlert());
  }, []);

  const handleResetSimulation = useCallback(() => {
    clearDemoTimers();
    stopAllSpeech();
    setIsAutoRunningDemo(false);
    setDemoStep(0);
    setQueueHighlighted(false);
    setSnapshot(mainFrameRef.current!.handleResetSimulation());
  }, [clearDemoTimers]);

  const executeDemoStep = useCallback(
    (stepNumber: number) => {
      const mf = mainFrameRef.current!;
      switch (stepNumber) {
        case 1: {
          mf.handleResetSimulation();
          mf.handleRegisterPatient('Patient A', false);
          mf.handleRegisterPatient('Patient B', false);
          const res = mf.handleRegisterPatient('Patient C', false);
          setSnapshot(res.snapshot);
          setDemoStep(1);
          speakAnnouncement(
            'Tokens 101, 102, and 103 generated for Patient A, Patient B, and Patient C, Normal priority',
            voiceEnabledRef.current
          );
          break;
        }
        case 2: {
          const nextSnap = mf.handleDisplayWaitingQueue();
          setSnapshot(nextSnap);
          triggerQueueHighlight();
          setDemoStep(2);
          break;
        }
        case 3: {
          const res = mf.handleRegisterPatient('Patient D', true);
          setSnapshot(res.snapshot);
          setDemoStep(3);
          if (res.ok && res.patient) {
            speakAnnouncement(
              `Token ${res.patient.getTokenNumber()} generated for ${res.patient.getName()}, Emergency priority`,
              voiceEnabledRef.current
            );
          }
          break;
        }
        case 4: {
          const nextSnap = mf.handleDisplayWaitingQueue();
          setSnapshot(nextSnap);
          triggerQueueHighlight();
          setDemoStep(4);
          break;
        }
        case 5: {
          const res = mf.handleCallNextPatient();
          setSnapshot(res.snapshot);
          setDemoStep(5);
          if (res.ok && res.patient) {
            speakAnnouncement(
              `Calling Token ${res.patient.getTokenNumber()}, ${res.patient.getName()}, Emergency priority, to consultation room`,
              voiceEnabledRef.current
            );
          }
          break;
        }
        case 6: {
          const nextSnap = mf.handleDisplayWaitingQueue();
          setSnapshot(nextSnap);
          triggerQueueHighlight();
          setDemoStep(6);
          break;
        }
        default:
          break;
      }
    },
    [triggerQueueHighlight]
  );

  const handleNextDemoStep = useCallback(() => {
    const next = demoStep >= 6 ? 1 : demoStep + 1;
    executeDemoStep(next);
  }, [demoStep, executeDemoStep]);

  const handleRunAutoDemo = useCallback(() => {
    clearDemoTimers();
    setIsAutoRunningDemo(true);
    setDemoStep(0);

    const stepDelays = [0, 1400, 2600, 4200, 5600, 7400];
    stepDelays.forEach((delay, idx) => {
      const stepNum = idx + 1;
      const timerId = window.setTimeout(() => {
        executeDemoStep(stepNum);
        if (stepNum === 6) {
          setIsAutoRunningDemo(false);
        }
      }, delay);
      demoTimersRef.current.push(timerId);
    });
  }, [clearDemoTimers, executeDemoStep]);

  const emergencyCount = snapshot.waitingPatients.filter(
    (p) => p.getPriorityLabel() === 'Emergency'
  ).length;
  const normalCount = snapshot.waitingPatients.length - emergencyCount;
  const ttsAvailable = isSpeechSynthesisSupported();

  return (
    <div className="min-h-screen bg-[#060D1E] text-slate-100 flex flex-col">
      {/* Enterprise Top Header Bar */}
      <header className="sticky top-0 z-30 bg-[#060D1E]/95 backdrop-blur-md border-b border-slate-800/90">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-4">
          {/* Left: Refined MedFlow Clinical Emblem & Title */}
          <div className="flex items-center gap-3 min-w-0">
            <TriageEmblemLogo className="w-9 h-9 shrink-0" />
            <div className="min-w-0">
              <h1 className="text-sm sm:text-base font-bold tracking-tight text-white truncate">
                MedFlow Clinical
              </h1>
              <p className="text-xs text-slate-400 truncate">
                Outpatient Triage &amp; Queue Operations
              </p>
            </div>
          </div>

          {/* Center: Operational Status Pill, Clock & Concise KPI Summary Pills */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-[#0B152C] border border-slate-800 text-slate-200 whitespace-nowrap">
              <span
                className="w-2 h-2 rounded-full bg-emerald-400 shrink-0"
                aria-hidden="true"
              />
              <span className="font-medium">OPD Desk 01 · Active</span>
            </div>

            <div className="px-2.5 py-1 rounded-md bg-[#0B152C] border border-slate-800 font-mono text-slate-300 tabular-nums whitespace-nowrap">
              {clockText}
            </div>

            <div className="hidden md:inline-flex items-center gap-3 px-3 py-1 rounded-md bg-[#0B152C] border border-slate-800 tabular-nums whitespace-nowrap">
              <span className="text-slate-400">
                Total Waiting{' '}
                <strong className="font-mono text-white ml-1">
                  {snapshot.waitingPatients.length}
                </strong>
              </span>
              <span aria-hidden="true" className="text-slate-700">
                |
              </span>
              <span className="text-slate-400">
                Emergency{' '}
                <strong className="font-mono text-rose-400 ml-1">
                  {emergencyCount}
                </strong>
              </span>
              <span aria-hidden="true" className="text-slate-700">
                |
              </span>
              <span className="text-slate-400">
                Normal{' '}
                <strong className="font-mono text-emerald-400 ml-1">
                  {normalCount}
                </strong>
              </span>
              <span aria-hidden="true" className="text-slate-700">
                |
              </span>
              <span className="text-slate-400">
                Next Token{' '}
                <strong className="font-mono text-sky-400 ml-1">
                  #{snapshot.nextTokenNumber}
                </strong>
              </span>
            </div>
          </div>

          {/* Right: Voice PA, Run 6-Step Protocol & Reset */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleToggleVoice}
              disabled={!ttsAvailable}
              aria-pressed={voiceEnabled}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 ${
                voiceEnabled && ttsAvailable
                  ? 'bg-emerald-500/12 text-emerald-300 border-emerald-500/35 hover:bg-emerald-500/20'
                  : 'bg-[#0B152C] text-slate-400 border-slate-800 hover:text-slate-200'
              }`}
            >
              {voiceEnabled && ttsAvailable ? (
                <Volume2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" aria-hidden="true" />
              ) : (
                <VolumeX className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              )}
              <span>Voice PA: {voiceEnabled && ttsAvailable ? 'ON' : 'OFF'}</span>
            </button>

            <button
              type="button"
              onClick={handleRunAutoDemo}
              disabled={isAutoRunningDemo}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-sky-500 text-slate-950 hover:bg-sky-400 disabled:opacity-60 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
            >
              <Play className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{isAutoRunningDemo ? 'Running Protocol...' : 'Run 6-Step Protocol'}</span>
            </button>

            <button
              type="button"
              onClick={handleResetSimulation}
              title="Reset operations queue"
              aria-label="Reset simulation"
              className="inline-flex items-center justify-center p-2 rounded-lg border border-slate-800 bg-[#0B152C] text-slate-300 hover:text-white hover:border-slate-700 transition-colors shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Enterprise Operations Workspace */}
      <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 py-5 space-y-5">
        {/* Clinical System Alert / Exception Banner */}
        {snapshot.alert && (
          <div
            role={snapshot.alert.type === 'error' ? 'alert' : 'status'}
            className={`flex items-start justify-between gap-4 px-4 py-3 rounded-xl border text-xs ${
              snapshot.alert.type === 'error'
                ? 'bg-rose-950/55 border-rose-500/40 text-rose-100'
                : snapshot.alert.type === 'success'
                ? 'bg-amber-950/45 border-amber-500/40 text-amber-100'
                : 'bg-sky-950/55 border-sky-500/40 text-sky-100'
            }`}
          >
            <div className="flex items-start gap-2.5 min-w-0">
              {snapshot.alert.type === 'error' ? (
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" aria-hidden="true" />
              ) : snapshot.alert.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
              ) : (
                <Info className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" aria-hidden="true" />
              )}
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 font-semibold">
                  {snapshot.alert.exceptionName && (
                    <span className="font-mono px-2 py-0.5 rounded bg-rose-500/20 text-rose-200 border border-rose-500/35">
                      {snapshot.alert.exceptionName}
                    </span>
                  )}
                  <span>{snapshot.alert.title}</span>
                </div>
                <p className="mt-0.5 opacity-90">{snapshot.alert.message}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleDismissAlert}
              aria-label="Dismiss alert"
              className="p-1 rounded hover:bg-white/10 transition-colors shrink-0 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        )}

        {/* 35% Left / 65% Right Operations Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left Column (~35%) */}
          <div className="lg:col-span-4 space-y-5">
            <PatientRegistrationCard
              nextTokenNumber={snapshot.nextTokenNumber}
              lastRegisteredPatient={snapshot.lastRegisteredPatient}
              onRegister={handleRegister}
            />
            <ConsultationSpotlightCard
              currentConsultation={snapshot.currentConsultation}
              previewNextPatient={snapshot.previewNextPatient}
              totalServed={snapshot.totalServed}
              onDisplayNext={handleDisplayNext}
              onCallNext={handleCallNext}
            />
          </div>

          {/* Right Column (~65%) */}
          <div className="lg:col-span-8 space-y-5">
            <WaitingQueueTableCard
              waitingPatients={snapshot.waitingPatients}
              isHighlighted={queueHighlighted}
              onDisplayWaitingQueue={handleDisplayWaitingQueue}
            />
            <DemoStepperBar
              currentStep={demoStep}
              isAutoRunning={isAutoRunningDemo}
              onRunAutoDemo={handleRunAutoDemo}
              onNextStep={handleNextDemoStep}
              onResetDemo={handleResetSimulation}
            />
            <EventLogCard logs={snapshot.logs} />
          </div>
        </div>
      </main>

      {/* Subtle Bottom-Right Java OOP Source Inspector Trigger */}
      <button
        type="button"
        onClick={() => setIsCodeDrawerOpen(true)}
        title="Inspect Java OOP Source"
        aria-label="Inspect Java OOP Source"
        className="group fixed bottom-5 right-5 z-40 w-10 h-10 rounded-full bg-slate-900/75 backdrop-blur-md border border-sky-400/20 text-sky-300/80 hover:text-white hover:border-sky-400/60 shadow-[0_4px_16px_rgba(2,6,23,0.55)] flex items-center justify-center transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
      >
        <Code2 className="w-4 h-4" aria-hidden="true" />
        <span
          role="tooltip"
          className="pointer-events-none absolute right-12 px-2.5 py-1 rounded-lg bg-[#060D1E] border border-slate-800 text-[11px] font-semibold text-slate-200 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
        >
          Inspect Java OOP Source
        </span>
      </button>

      {/* Slide-Over Java OOP Source Drawer */}
      <JavaCodeDrawer
        isOpen={isCodeDrawerOpen}
        onClose={() => setIsCodeDrawerOpen(false)}
      />
    </div>
  );
}

export default App;
