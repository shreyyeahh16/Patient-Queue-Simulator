import { EmptyQueueException } from './Exceptions';
import { Patient } from './Patient';

export class PatientQueue {
  #patients: Patient[] = [];

  public addPatient(patient: Patient): void {
    this.#patients.push(patient);
    this.#patients.sort((a, b) => {
      const priorityDiff = a.getPriorityWeight() - b.getPriorityWeight();
      if (priorityDiff !== 0) {
        return priorityDiff;
      }
      return a.getArrivalSequence() - b.getArrivalSequence();
    });
  }

  public peekNextPatient(): Patient {
    if (this.isEmpty()) {
      throw new EmptyQueueException(
        'No patients are currently waiting in the triage queue.'
      );
    }
    return this.#patients[0];
  }

  public callNextPatient(): Patient {
    if (this.isEmpty()) {
      throw new EmptyQueueException(
        'Cannot call next patient because the waiting queue is empty.'
      );
    }
    const next = this.#patients.shift();
    if (!next) {
      throw new EmptyQueueException(
        'Cannot call next patient because the waiting queue is empty.'
      );
    }
    return next;
  }

  public getWaitingPatients(): Patient[] {
    return [...this.#patients];
  }

  public isEmpty(): boolean {
    return this.#patients.length === 0;
  }

  public size(): number {
    return this.#patients.length;
  }

  public clear(): void {
    this.#patients = [];
  }
}
