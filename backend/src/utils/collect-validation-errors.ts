import type { ZodError } from 'zod';
import type { ValidationErrorDetail } from '../types/order';

export function collectValidationErrors(error: ZodError): ValidationErrorDetail[] {
  return error.issues.map((issue) => ({
    field: issue.path.length > 0 ? issue.path.join('.') : 'body',
    message: issue.message
  }));
}
