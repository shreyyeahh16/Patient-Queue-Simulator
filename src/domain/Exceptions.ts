export class InvalidPatientException extends Error {
  public readonly exceptionName = 'InvalidPatientException';

  constructor(message: string) {
    super(message);
    this.name = 'InvalidPatientException';
    Object.setPrototypeOf(this, InvalidPatientException.prototype);
  }
}

export class EmptyQueueException extends Error {
  public readonly exceptionName = 'EmptyQueueException';

  constructor(message: string) {
    super(message);
    this.name = 'EmptyQueueException';
    Object.setPrototypeOf(this, EmptyQueueException.prototype);
  }
}
