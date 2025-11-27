import { existsSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';

import pino from 'pino';
import pretty from 'pino-pretty';

const LOG_DIRECTORY = resolve(process.cwd(), 'logs');
const LOG_FILE_PATH = resolve(LOG_DIRECTORY, 'application.log');

if (!existsSync(LOG_DIRECTORY)) {
  mkdirSync(LOG_DIRECTORY, { recursive: true });
}

const consoleStream = pretty({
  colorize: true,
  translateTime: 'yyyy-mm-dd HH:MM:ss.l',
  levelFirst: true,
  ignore: 'pid,hostname',
  messageFormat: (log, messageKey) => String(log[messageKey] ?? ''),
});

const fileStream = pino.destination({
  dest: LOG_FILE_PATH,
  sync: false,
});

const logger = pino(
  {
    level: process.env.LOG_LEVEL ?? 'info',
    formatters: {
      level(label) {
        return { level: label.toUpperCase() };
      },
    },
    timestamp: pino.stdTimeFunctions.isoTime,
  },
  pino.multistream([
    { stream: consoleStream },
    { stream: fileStream },
  ]),
);

class Logger {
  public static info(message: string): void {
    logger.info(message);
  }

  public static warn(message: string): void {
    logger.warn(message);
  }

  public static error(message: string, error?: unknown): void {
    if (error instanceof Error) {
      logger.error({ err: error }, message);
      return;
    }

    if (error !== undefined) {
      logger.error({ error }, message);
      return;
    }

    logger.error(message);
  }

  public static debug(message: string): void {
    logger.debug(message);
  }
}

export default Logger;
