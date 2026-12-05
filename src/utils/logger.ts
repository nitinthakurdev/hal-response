import winston, { format, transports, type Logger } from "winston";

const levelColors: Record<string, string> = {
    error: "\x1b[31m", // red
    warn: "\x1b[33m", // yellow
    info: "\x1b[32m", // green
    http: "\x1b[35m", // magenta
    debug: "\x1b[36m", // cyan
};
const RESET = "\x1b[0m";

const stringify = (value: unknown): string => {
    if (value instanceof Error) return JSON.stringify(value.stack ?? value.message);
    if (typeof value === "object" && value !== null) return JSON.stringify(value);
    return JSON.stringify(value);
};

// Output:
// INFO:
//     message: "Server running on port 5000"
//     service: "server"
const prettyFormat = format.printf((info) => {
    const { level, message, ...meta } = info;
    const color = levelColors[level] ?? "";
    const lines = [`${color}${level.toUpperCase()}:${RESET}`, `    message: ${stringify(message)}`];
    for (const [key, value] of Object.entries(meta)) {
        lines.push(`    ${key}: ${stringify(value)}`);
    }
    return lines.join("\n");
});

const baseLogger = winston.createLogger({
    level: process.env["LOG_LEVEL"] ?? "info",
    format: format.combine(format.errors({ stack: true }), prettyFormat),
    transports: [new transports.Console({ handleExceptions: true, handleRejections: true })],
    exitOnError: false,
});

/** Options for {@link createLogger}. Every field is optional. */
export interface LoggerOptions {
    /** Name of the service or module, e.g. "auth". Logged as `service`. */
    service?: string;
    /** Source file the logs come from, e.g. "app.ts". Logged as `filename`. */
    filename?: string;
}

/**
 * Create a winston logger whose every log line carries the given service name and/or filename.
 *
 * Log level comes from the `LOG_LEVEL` env variable (default `"info"`).
 *
 * @param options A service name string, or `{ service?, filename? }`.
 * @returns A winston `Logger` (`error`, `warn`, `info`, `http`, `debug`).
 *
 * @example
 * const logger = createLogger({ service: "server", filename: "app.ts" });
 * logger.info("Server running on port 5000");
 * // INFO:
 * //     message: "Server running on port 5000"
 * //     service: "server"
 * //     filename: "app.ts"
 */
export const createLogger = (options: string | LoggerOptions = {}): Logger => {
    const { service, filename } = typeof options === "string" ? { service: options } : options;
    const meta: Record<string, string> = {};
    if (service) meta["service"] = service;
    if (filename) meta["filename"] = filename;
    return baseLogger.child(meta);
};
