import type { Request, Response } from 'express';

// Readiness probe — there are no external dependencies, so the service is ready once it listens
export default async function ready(_req: Request, res: Response) {
  res.sendStatus(200);
}
