import { InvalidPatientException } from './Exceptions';

export type PriorityLabel = 'Emergency' | 'Normal';

export abstract class Patient {
  #tokenNumber: number;
  #name: string = '';
  #arrivalSequence: number;

  constructor(tokenNumber: number, name: string, arrivalSequence: number) {
    this.#tokenNumber = tokenNumber;
    this.#arrivalSequence = arrivalSequence;
    this.setName(name);
  }

  public getTokenNumber(): number {
    return this.#tokenNumber;
  }

  public getFormattedToken(): string {
    return `#${this.#tokenNumber}`;
  }

  public getName(): string {
    return this.#name;
  }

  public getArrivalSequence(): number {
    return this.#arrivalSequence;
  }

  public setName(name: string): void {
    if (!name || name.trim().length === 0) {
      throw new InvalidPatientException(
        'Patient name cannot be blank. Please enter a valid patient name.'
      );
    }
    this.#name = name.trim();
  }

  public abstract getPriorityWeight(): number;

  public abstract getPriorityLabel(): PriorityLabel;
}
