import { HalError } from "@/errorConfig";
import { StatusCodes } from "http-status-codes";


export class TooManyRequestsError extends HalError {
    statusCode = StatusCodes.TOO_MANY_REQUESTS;
    code = "RATE_LIMITED";
    constructor(message: string, details?: Record<string, any>[], meta?: Record<string, any>) {
        super(message,details,meta)
    }
};