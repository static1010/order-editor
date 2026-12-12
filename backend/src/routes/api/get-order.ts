import logger from '../../logger';
import { getOrder as getSavedOrder } from '../../services/order-service';
import type { Request, Response } from 'express';

export default async function getOrder(_req: Request, res: Response) {
  const startedAt = Date.now();
  try {
    return res.json({ order: getSavedOrder(), durationMs: Date.now() - startedAt });
  } catch (e) {
    logger.error(e, 'Error getting order');
    return res.status(500).json({ message: 'Something went wrong while getting the order' });
  }
}
