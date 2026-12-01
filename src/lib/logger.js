import pino from "pino";

const isTest = process.env.NODE_ENV === "test";

export const logger = pino({
  level: process.env.LOG_LEVEL || (isTest ? "silent" : "info"),
  base: { app: "jobboard" },
  timestamp: pino.stdTimeFunctions.isoTime,
  redact: {
    paths: [
      "password",
      "passwordHash",
      "encrypted_password",
      "token",
      "cookie",
      "authorization",
      "endpoint",
      "keys",
      "p256dh",
      "auth",
      "secret",
      "*.password",
      "*.passwordHash",
      "*.token",
      "*.cookie",
      "*.authorization",
      "*.endpoint",
      "*.keys",
      "*.p256dh",
      "*.auth",
      "req.headers.cookie",
      "req.headers.authorization",
    ],
    censor: "[REDACTED]",
  },
});

/**
 * Buat child logger untuk modul/layanan tertentu (mis. "push-worker", "api:admin").
 * @param {string} service
 */
export function createLogger(service) {
  return logger.child({ service });
}

/**
 * Format error secara aman untuk dicatat oleh Pino tanpa membocorkan kredensial.
 * @param {unknown} error
 */
export function serializeError(error) {
  if (error instanceof Error) {
    const out = {
      name: error.name,
      message: error.message,
    };
    if ("code" in error && error.code !== undefined) {
      out.code = error.code;
    }
    if (process.env.NODE_ENV !== "production" && error.stack) {
      out.stack = error.stack;
    }
    return out;
  }
  return { message: String(error) };
}
