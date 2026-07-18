import type { SerializedErrorResponse } from "./types/error.js";

/**
 * Base class for all operational (expected) errors thrown by this package.
 *
 * Subclasses define a `statusCode` and `code`, and instances carry an
 * optional `details` array so errors can be serialized into a consistent
 * JSON response for the client via `serilizedErrorResponse()`.
 */

export abstract class CustomError extends Error {
    public abstract statusCode: number;
    public abstract code: string;
    public details?: Record<string, any>[] | undefined;
    public meta?: Record<string, any> | undefined;
    public isOperational: boolean;

    constructor(
        message: string,
        details?: Record<string, any>[],
        meta?: Record<string, any>,
        ) {
        super(message);
        this.name = this.constructor.name; // picks up the subclass name automatically
        this.details = details;
        this.meta = meta;
        this.isOperational = true;

        // restore the prototype chain so `instanceof` works for subclasses
        Object.setPrototypeOf(this, new.target.prototype);

        // capture a clean stack trace (V8-only API — Node/Chrome; untyped without @types/node)
        const capture = (Error as ErrorConstructor & {
            captureStackTrace?: (target: object, ctor?: Function) => void;
        }).captureStackTrace;
        capture?.(this, this.constructor);
    };

    /**
     * Builds the JSON error body sent to the client.
     * `details` and extra `meta` fields are included only when present;
     * `requestId` only when passed.
     */
    serilizedErrorResponse(requestId?: string): SerializedErrorResponse {
        return {
            success: false,
            statusCode: this.statusCode,
            error: {
                code: this.code,
                message: this.message,
                ...(this.details?.length ? { details: this.details } : {}),
            },
            meta: {
                ...(this.meta ?? {}),
                ...(requestId ? { requestId } : {}),
                timestamp: new Date().toISOString(),
            },
        };
    }
}

