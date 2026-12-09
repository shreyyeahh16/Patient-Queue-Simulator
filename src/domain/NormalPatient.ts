import { Patient, PriorityLabel } from './Patient';

export class NormalPatient extends Patient {
  constructor(tokenNumber: number, name: string, arrivalSequence: number) {
    super(tokenNumber, name, arrivalSequence);
  }

  public getPriorityWeight(): number {
    return 2;
  }

  public getPriorityLabel(): PriorityLabel {
    return 'Normal';
  }
}
