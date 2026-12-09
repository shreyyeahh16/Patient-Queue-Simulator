import { EmergencyPatient } from './EmergencyPatient';
import { NormalPatient } from './NormalPatient';
import { Patient } from './Patient';
import { PatientQueue } from './PatientQueue';

export class HospitalManagement {
  public static readonly INITIAL_TOKEN_NUMBER = 101;

  #queue: PatientQueue;
  #nextTokenNumber: number;
  #arrivalCounter: number;
  #currentConsultation: Patient | null;
  #totalServed: number;

  constructor() {
    this.#queue = new PatientQueue();
    this.#nextTokenNumber = HospitalManagement.INITIAL_TOKEN_NUMBER;
    this.#arrivalCounter = 0;
    this.#currentConsultation = null;
    this.#totalServed = 0;
  }

  public registerPatient(name: string, isEmergency: boolean): Patient {
    const tentativeToken = this.#nextTokenNumber;
    const tentativeArrival = this.#arrivalCounter + 1;

    const patient: Patient = isEmergency
      ? new EmergencyPatient(tentativeToken, name, tentativeArrival)
      : new NormalPatient(tentativeToken, name, tentativeArrival);

    this.#nextTokenNumber += 1;
    this.#arrivalCounter += 1;
    this.#queue.addPatient(patient);

    return patient;
  }

  public displayNextPatient(): Patient {
    return this.#queue.peekNextPatient();
  }

  public callNextPatientForConsultation(): Patient {
    const nextPatient = this.#queue.callNextPatient();
    this.#currentConsultation = nextPatient;
    this.#totalServed += 1;
    return nextPatient;
  }

  public getWaitingPatientList(): Patient[] {
    return this.#queue.getWaitingPatients();
  }

  public getNextTokenNumber(): number {
    return this.#nextTokenNumber;
  }

  public getCurrentConsultation(): Patient | null {
    return this.#currentConsultation;
  }

  public getTotalServed(): number {
    return this.#totalServed;
  }

  public isQueueEmpty(): boolean {
    return this.#queue.isEmpty();
  }

  public reset(): void {
    this.#queue.clear();
    this.#nextTokenNumber = HospitalManagement.INITIAL_TOKEN_NUMBER;
    this.#arrivalCounter = 0;
    this.#currentConsultation = null;
    this.#totalServed = 0;
  }
}
