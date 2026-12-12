import logger from '../../logger';
import { getProducts as getCatalog } from '../../services/order-service';
import type { Request, Response } from 'express';

export default async function getProducts(_req: Request, res: Response) {
  const startedAt = Date.now();
  try {
    return res.json({ products: getCatalog(), durationMs: Date.now() - startedAt });
  } catch (e) {
    logger.error(e, 'Error getting products');
    return res.status(500).json({ message: 'Something went wrong while getting products' });
  }
}
