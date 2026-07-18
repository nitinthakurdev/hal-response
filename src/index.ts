/**
 * hal-response — public entry point.
 *
 * Everything the package exposes is re-exported from here, so consumers
 * import from "hal-response" directly.
 */

// Shape of the JSON error body returned by `serialize()`
export type { SerializedErrorResponse, HalLinks } from "@/types/error";

// Abstract base class — extend this to create your own error types
export { HalError } from "@/configuration";

// Ready-made error classes (one per HTTP status)
export { BadRequestError } from "@/errors/badRequestError";
