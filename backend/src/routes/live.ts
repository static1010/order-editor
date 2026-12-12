import logger from '../logger';
import type { Request, Response } from 'express';

let tainted = false;

// Liveness probe
export default async function live(_req: Request, res: Response) {
  if (tainted) {
    res.sendStatus(500);
  } else {
    res.end();
  }
}

process.on('uncaughtException', (err) => {
  logger.error('FATAL: Uncaught Exception: %s %s', err.message, err.stack);
  // An uncaught exception indicates a severe programming mistake; flag the service as tainted
  tainted = true;
});
