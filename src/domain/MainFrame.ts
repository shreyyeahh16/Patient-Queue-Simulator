import { EmptyQueueException, InvalidPatientException } from './Exceptions';
import { HospitalManagement } from './HospitalManagement';
import { Patient } from './Patient';

export type LogEntryKind =
  | 'REGISTER'
  | 'PEEK'
  | 'CALL'
  | 'QUEUE_DISPLAY'
  | 'EXCEPTION'
  | 'SYSTEM';

export interface QueueLogEntry {
  id: string;
  timestamp: string;
  kind: LogEntryKind;
  title: string;
  detail: string;
  tokenNumber?: number;
  priority?: 'Emergency' | 'Normal';
  exceptionType?: 'InvalidPatientException' | 'EmptyQueueException';
}

export interface UIAlertState {
  id: string;
  type: 'error' | 'info' | 'success';
  exceptionName?: 'InvalidPatientException' | 'EmptyQueueException';
  title: string;
  message: string;
}

export interface MainFrameSnapshot {
  waitingPatients: Patient[];
  currentConsultation: Patient | null;
  previewNextPatient: Patient | null;
  lastRegisteredPatient: Patient | null;
  nextTokenNumber: number;
  totalServed: number;
  alert: UIAlertState | null;
  logs: QueueLogEntry[];
}

export class MainFrame {
  #hospitalManagement: HospitalManagement;
  #logs: QueueLogEntry[] = [];
  #lastRegisteredPatient: Patient | null = null;
  #previewNextPatient: Patient | null = null;
  #activeAlert: UIAlertState | null = null;
  #eventCounter = 0;

  constructor(hospitalManagement?: HospitalManagement) {
    this.#hospitalManagement = hospitalManagement ?? new HospitalManagement();
    this.#appendLog(
      'SYSTEM',
      'Triage Console Initialized',
      `Sequential token generator armed at #${HospitalManagement.INITIAL_TOKEN_NUMBER}.`
    );
  }

  public handleRegisterPatient(
    name: string,
    isEmergency: boolean
  ): { ok: boolean; patient?: Patient; snapshot: MainFrameSnapshot } {
    try {
      const patient = this.#hospitalManagement.registerPatient(name, isEmergency);
      this.#lastRegisteredPatient = patient;
      this.#previewNextPatient = this.#safePeek();
      this.#activeAlert = null;

      this.#appendLog(
        'REGISTER',
        `Registered ${patient.getPriorityLabel()} Patient`,
        `Assigned Token ${patient.getFormattedToken()} to ${patient.getName()} (Arrival #${patient.getArrivalSequence()}, Weight ${patient.getPriorityWeight()}).`,
        patient.getTokenNumber(),
        patient.getPriorityLabel()
      );

      return { ok: true, patient, snapshot: this.getSnapshot() };
    } catch (error) {
      if (error instanceof InvalidPatientException) {
        this.#activeAlert = {
          id: this.#nextId(),
          type: 'error',
          exceptionName: 'InvalidPatientException',
          title: 'InvalidPatientException Caught',
          message: error.message,
        };
        this.#appendLog(
          'EXCEPTION',
          'InvalidPatientException',
          error.message,
          undefined,
          undefined,
          'InvalidPatientException'
        );
        return { ok: false, snapshot: this.getSnapshot() };
      }
      throw error;
    }
  }

  public handleDisplayNextPatient(): {
    ok: boolean;
    patient?: Patient;
    snapshot: MainFrameSnapshot;
  } {
    try {
      const next = this.#hospitalManagement.displayNextPatient();
      this.#previewNextPatient = next;
      this.#activeAlert = {
        id: this.#nextId(),
        type: 'info',
        title: `Next Up: Token ${next.getFormattedToken()}`,
        message: `${next.getName()} (${next.getPriorityLabel()} Priority, Arrival #${next.getArrivalSequence()}) is first in line for consultation.`,
      };
      this.#appendLog(
        'PEEK',
        'Displayed Next Patient',
        `Next in line: Token ${next.getFormattedToken()} — ${next.getName()} (${next.getPriorityLabel()}).`,
        next.getTokenNumber(),
        next.getPriorityLabel()
      );
      return { ok: true, patient: next, snapshot: this.getSnapshot() };
    } catch (error) {
      if (error instanceof EmptyQueueException) {
        this.#previewNextPatient = null;
        this.#activeAlert = {
          id: this.#nextId(),
          type: 'error',
          exceptionName: 'EmptyQueueException',
          title: 'EmptyQueueException Caught',
          message: error.message,
        };
        this.#appendLog(
          'EXCEPTION',
          'EmptyQueueException',
          error.message,
          undefined,
          undefined,
          'EmptyQueueException'
        );
        return { ok: false, snapshot: this.getSnapshot() };
      }
      throw error;
    }
  }

  public handleCallNextPatient(): {
    ok: boolean;
    patient?: Patient;
    snapshot: MainFrameSnapshot;
  } {
    try {
      const called = this.#hospitalManagement.callNextPatientForConsultation();
      this.#previewNextPatient = this.#safePeek();
      this.#activeAlert = {
        id: this.#nextId(),
        type: 'success',
        title: `Calling Token ${called.getFormattedToken()}`,
        message: `${called.getName()} (${called.getPriorityLabel()}) has entered active consultation.`,
      };
      this.#appendLog(
        'CALL',
        'Called Patient to Consultation',
        `Token ${called.getFormattedToken()} — ${called.getName()} (${called.getPriorityLabel()}) moved to active consultation.`,
        called.getTokenNumber(),
        called.getPriorityLabel()
      );
      return { ok: true, patient: called, snapshot: this.getSnapshot() };
    } catch (error) {
      if (error instanceof EmptyQueueException) {
        this.#previewNextPatient = null;
        this.#activeAlert = {
          id: this.#nextId(),
          type: 'error',
          exceptionName: 'EmptyQueueException',
          title: 'EmptyQueueException Caught',
          message: error.message,
        };
        this.#appendLog(
          'EXCEPTION',
          'EmptyQueueException',
          error.message,
          undefined,
          undefined,
          'EmptyQueueException'
        );
        return { ok: false, snapshot: this.getSnapshot() };
      }
      throw error;
    }
  }

  public handleDisplayWaitingQueue(): MainFrameSnapshot {
    const waiting = this.#hospitalManagement.getWaitingPatientList();
    if (waiting.length === 0) {
      this.#appendLog(
        'QUEUE_DISPLAY',
        'Displayed Waiting Queue',
        'Queue inspected: 0 patients currently waiting.'
      );
    } else {
      const summary = waiting
        .map((p) => `${p.getFormattedToken()} (${p.getPriorityLabel()})`)
        .join(' -> ');
      this.#appendLog(
        'QUEUE_DISPLAY',
        'Displayed Waiting Queue',
        `Ordered queue (${waiting.length}): ${summary}`
      );
    }
    return this.getSnapshot();
  }

  public handleDismissAlert(): MainFrameSnapshot {
    this.#activeAlert = null;
    return this.getSnapshot();
  }

  public handleResetSimulation(): MainFrameSnapshot {
    this.#hospitalManagement.reset();
    this.#lastRegisteredPatient = null;
    this.#previewNextPatient = null;
    this.#activeAlert = null;
    this.#logs = [];
    this.#appendLog(
      'SYSTEM',
      'Simulation Reset',
      `Queue cleared and token counter reset to #${HospitalManagement.INITIAL_TOKEN_NUMBER}.`
    );
    return this.getSnapshot();
  }

  public getSnapshot(): MainFrameSnapshot {
    return {
      waitingPatients: this.#hospitalManagement.getWaitingPatientList(),
      currentConsultation: this.#hospitalManagement.getCurrentConsultation(),
      previewNextPatient: this.#previewNextPatient ?? this.#safePeek(),
      lastRegisteredPatient: this.#lastRegisteredPatient,
      nextTokenNumber: this.#hospitalManagement.getNextTokenNumber(),
      totalServed: this.#hospitalManagement.getTotalServed(),
      alert: this.#activeAlert,
      logs: [...this.#logs],
    };
  }

  #safePeek(): Patient | null {
    if (this.#hospitalManagement.isQueueEmpty()) {
      return null;
    }
    return this.#hospitalManagement.displayNextPatient();
  }

  #nextId(): string {
    this.#eventCounter += 1;
    return `evt-${this.#eventCounter}`;
  }

  #appendLog(
    kind: LogEntryKind,
    title: string,
    detail: string,
    tokenNumber?: number,
    priority?: 'Emergency' | 'Normal',
    exceptionType?: 'InvalidPatientException' | 'EmptyQueueException'
  ): void {
    const now = new Date();
    const timestamp = now.toLocaleTimeString('en-US', {
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    this.#logs = [
      {
        id: this.#nextId(),
        timestamp,
        kind,
        title,
        detail,
        tokenNumber,
        priority,
        exceptionType,
      },
      ...this.#logs,
    ].slice(0, 50);
  }
}
