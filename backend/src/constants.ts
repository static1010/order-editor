export const SERVICE_NAME = 'order-editor-backend';

// Send this header with value "true" to make PUT /api/order fail after validation (see README)
export const SIMULATE_FAILURE_HEADER = 'x-simulate-failure';

export const CURRENCY = 'EUR';

// Highest quantity allowed on one order line; also enforced after duplicate lines are merged
export const MAX_QUANTITY = 999;
