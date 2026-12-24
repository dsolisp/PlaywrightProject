// Pino logger. Control via env vars:
//   LOG_LEVEL=debug|info|warn|error (default: info)
//   LOG_TO_FILE=false to skip file output
//   LOG_SILENT=true to shut it up completely (handy for unit tests)
import fs from 'node:fs';
import pino from 'pino';

const logLevel = process.env.LOG_LEVEL || 'info';
const logToFile = process.env.LOG_TO_FILE !== 'false';
const logSilent = process.env.LOG_SILENT === 'true';

const streams: pino.StreamEntry[] = [{ level: logLevel as pino.Level, stream: process.stdout }];

if (logToFile && !logSilent) {
  fs.mkdirSync('test-results/logs', { recursive: true });
  streams.push(
    {
      level: logLevel as pino.Level,
      stream: fs.createWriteStream('test-results/logs/test.log', { flags: 'a' }),
    },
    {
      level: 'error',
      stream: fs.createWriteStream('test-results/logs/error.log', { flags: 'a' }),
    },
  );
}

export const logger = pino(
  {
    level: logSilent ? 'silent' : logLevel,
    base: { service: 'playwright-tests' },
    timestamp: pino.stdTimeFunctions.isoTime,
  },
  pino.multistream(streams),
);

// ── Helpers ──────────────────────────────────────────────────────────

export function logApiRequest(
  method: string,
  url: string,
  status: number,
  durationMs: number,
): void {
  logger.info({
    event: 'api_request',
    method,
    url,
    status,
    durationMs,
    msg: 'API request',
  });
}

export default logger;
