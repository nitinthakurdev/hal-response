/**
 * hal-response — public entry point.
 *
 * Everything the package exposes is re-exported from here, so consumers
 * import from "hal-response" directly.
 */

// Shape of the JSON error body returned by `serilizedErrorResponse()`
export type { SerializedErrorResponse } from "@/types/error";

// Abstract base class — extend this to create your own error types
export { CustomError } from "@/configration";

// Ready-made error classes (one per HTTP status)
export { BadRequestError } from "@/errors/BadRequest";
