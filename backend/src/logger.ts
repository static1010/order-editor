import Pino from 'pino';

const nodeEnv = process.env.NODE_ENV;

const defaultLevel = nodeEnv === 'production' ? 'warn' : 'info';

const logger = Pino({
  level: nodeEnv === 'local-dev' ? 'debug' : nodeEnv === 'test' ? 'silent' : defaultLevel,
  formatters: {
    level: (level) => ({ level })
  },
  messageKey: 'message',
  timestamp: () => `,"time": "${new Date().toISOString()}"`,
  ...(nodeEnv === 'local-dev'
    ? {
        transport: {
          target: 'pino-pretty',
          options: {
            colorize: true,
            singleLine: false
          }
        }
      }
    : {})
});

export default logger;
