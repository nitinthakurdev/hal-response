import type { HalLinks } from "./error.js";

/**
 * Shape of the JSON success body returned by `HalSuccess#serialize()`.
 * Mirrors `SerializedErrorResponse` so clients get a consistent envelope,
 * with `service` surfaced at the top level (right after `success`) so the
 * caller can see which service produced the response.
 */
export interface SerializedSuccessResponse<T = unknown> {
    success: true;
    statusCode: number;
    service?: string;
    message?: string;
    _links?: HalLinks;
    data: T;
    meta: {
        [key: string]: any;
    };
};



/** Identifies which service produced a response. */
export interface HalSuccessConfig {
    service?: string;  // e.g. "userService" (optional)
}

/** Optional per-response extras. */
export interface SerializeOptions {
    message?: string;
    links?: HalLinks;
    requestId?: string;
    meta?: Record<string, any>;
}