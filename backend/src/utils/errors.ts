import type { ValidationErrorDetail } from '../types/order';

export class OrderValidationError extends Error {
  constructor(public readonly details: ValidationErrorDetail[]) {
    super('Order is invalid');
    this.name = 'OrderValidationError';
  }
}

export class SimulatedSaveFailureError extends Error {
  constructor() {
    super('Simulated save failure');
    this.name = 'SimulatedSaveFailureError';
  }
}
