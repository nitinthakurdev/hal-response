import { HalError } from "@/errorConfig";
import { StatusCodes } from "http-status-codes";


export class PayloadTooLargeError extends HalError {
    statusCode = StatusCodes.REQUEST_TOO_LONG;
    code = "PAYLOAD_TOO_LARGE";
    constructor(message: string, details?: Record<string, any>[], meta?: Record<string, any>) {
        super(message,details,meta)
    }
};