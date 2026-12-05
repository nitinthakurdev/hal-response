/**
 * hal-response — public entry point.
 *
 * Everything the package exposes is re-exported from here, so consumers
 * import from "hal-response" directly.
 */

// Response body shapes returned by `serialize()`
export type { SerializedErrorResponse, HalLinks } from "@/types/error";
export type { SerializedSuccessResponse, HalSuccessConfig, SerializeOptions } from "@/types/success";


// Wraps async controllers so thrown errors reach the error middleware
export { AsyncHandler } from "@/utils/asyncHandler";
export type { AsyncController } from "@/utils/asyncHandler";

// Pretty, colored console logger tagged with service and/or filename
export { createLogger } from "@/utils/logger";
export type { LoggerOptions } from "@/utils/logger";

// Request validation middleware — one per schema library
export { zodValidator } from "@/validators/zodValidator";
export { yupValidator } from "@/validators/yupValidator";
export { joiValidator } from "@/validators/joiValidator";
export { vineValidator } from "@/validators/vineValidator";
// Build a validator for any other library
export { createValidator } from "@/validators/createValidator";
export type {
    ValidatorSchemas,
    ValidationIssue,
    ValidationResult,
    SchemaRunner,
    RequestPart,
} from "@/validators/createValidator";
export type { ZodSchema } from "@/validators/zodValidator";
export type { YupSchema } from "@/validators/yupValidator";
export type { JoiSchema } from "@/validators/joiValidator";
export type { VineSchema } from "@/validators/vineValidator";

// Abstract base class — extend this to create your own error types
export { HalError } from "@/errorConfig";

// Builder for successful responses (the counterpart to HalError)
export { HalSuccess } from "@/successConfig";

// --- Built-in error classes (one per HTTP status) ---

// 4xx — client errors
export { BadRequestError } from "@/errors/badRequestError";           // 400
export { UnauthorizedError } from "@/errors/unauthorizedError";       // 401
export { ForbiddenError } from "@/errors/forbiddenError";             // 403
export { NotFoundError } from "@/errors/notFoundError";               // 404
export { ConflictError } from "@/errors/conflictError";               // 409
export { PayloadTooLargeError } from "@/errors/payloadTooLargeError"; // 413
export { UnprocessableEntityError } from "@/errors/unprocessableEntityError"; // 422
export { TooManyRequestsError } from "@/errors/tooManyRequestsError"; // 429

// 5xx — server errors
export { InternalServerError } from "@/errors/InternalServerError";     // 500
export { NotImplementedError } from "@/errors/notImplementedError";     // 501
export { BadGatewayError } from "@/errors/badGatewayError";             // 502
export { ServiceUnavailableError } from "@/errors/serviceUnavailableError"; // 503
export { GatewayTimeoutError } from "@/errors/gatewayTimeoutError";     // 504
