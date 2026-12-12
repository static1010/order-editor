import express from 'express';
import config from './config';
import logger from './logger';
import { SERVICE_NAME } from './constants';
import routes from './routes';
import type { NextFunction, Request, Response } from 'express';

export function createExpressApplication() {
  const app = express();
  app.use(express.json());
  app.use(routes);
  // Malformed JSON bodies end up here. Express needs all four parameters to treat this as an error handler.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  app.use((err: Error & { status?: number; type?: string }, _req: Request, res: Response, _next: NextFunction) => {
    if (err.type === 'entity.parse.failed') {
      return res.status(400).json({ message: 'Request body is not valid JSON' });
    }
    logger.error(err, 'Unhandled error');
    return res.status(err.status ?? 500).json({ message: 'Something went wrong' });
  });
  return app;
}

// Only start listening when this file is run directly, never when it is imported (e.g. by tests)
if (require.main === module) {
  startServer();
}

function startServer() {
  const app = createExpressApplication();
  const { port } = config;
  const server = app.listen(port, (error?: Error) => {
    if (error) {
      logger.error('%s could not start on port %s: %s', SERVICE_NAME, port, error.message);
      process.exit(1);
    }
    logger.info('%s listening at http://localhost:%s', SERVICE_NAME, port);
  });

  process.once('SIGTERM', () => {
    logger.info('Received SIGTERM, shutting down');
    server.close(() => process.exit(0));
  });
}
