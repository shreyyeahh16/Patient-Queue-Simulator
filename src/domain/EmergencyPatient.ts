import { Patient, PriorityLabel } from './Patient';

export class EmergencyPatient extends Patient {
  constructor(tokenNumber: number, name: string, arrivalSequence: number) {
    super(tokenNumber, name, arrivalSequence);
  }

  public getPriorityWeight(): number {
    return 1;
  }

  public getPriorityLabel(): PriorityLabel {
    return 'Emergency';
  }
}
