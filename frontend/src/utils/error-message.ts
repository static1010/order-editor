type ApiErrorBody = {
  message?: string;
  errors?: { field: string; message: string }[];
};

// Turns an RTK Query error into a sentence the user can act on
export function getErrorMessage(error: unknown, fallback: string): string {
  if (typeof error !== 'object' || error === null || !('status' in error)) {
    return fallback;
  }
  if (error.status === 'FETCH_ERROR') {
    return 'Could not reach the server. Check your connection and try again.';
  }
  const body = (error as { data?: ApiErrorBody }).data;
  if (body?.errors && body.errors.length > 0) {
    return `${body.message ?? fallback}: ${body.errors.map((detail) => detail.message).join(' ')}`;
  }
  return body?.message ?? fallback;
}
