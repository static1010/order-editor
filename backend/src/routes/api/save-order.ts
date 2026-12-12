import logger from '../../logger';
import { SIMULATE_FAILURE_HEADER } from '../../constants';
import { saveOrderSchema } from '../../schemas/save-order-schema';
import { saveOrder as persistOrder } from '../../services/order-service';
import { collectValidationErrors } from '../../utils/collect-validation-errors';
import { OrderValidationError, SimulatedSaveFailureError } from '../../utils/errors';
import type { Request, Response } from 'express';

export default async function saveOrder(req: Request, res: Response) {
  const startedAt = Date.now();
  const parsed = saveOrderSchema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({ message: 'Invalid order', errors: collectValidationErrors(parsed.error) });
  }

  try {
    const simulateFailure = req.get(SIMULATE_FAILURE_HEADER) === 'true';
    const order = await persistOrder(parsed.data.items, { simulateFailure });
    return res.json({ order, durationMs: Date.now() - startedAt });
  } catch (e) {
    if (e instanceof OrderValidationError) {
      return res.status(400).json({ message: 'Invalid order', errors: e.details });
    }
    if (e instanceof SimulatedSaveFailureError) {
      logger.warn('Simulated save failure triggered');
      return res
        .status(500)
        .json({ message: 'Saving the order failed (simulated). The last saved order is unchanged — please retry.' });
    }
    logger.error(e, 'Error saving order');
    return res.status(500).json({ message: 'Something went wrong while saving the order' });
  }
}
