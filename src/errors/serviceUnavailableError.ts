import { HalError } from "@/errorConfig";
import { StatusCodes } from "http-status-codes";


export class ServiceUnavailableError extends HalError {
    statusCode = StatusCodes.SERVICE_UNAVAILABLE;
    code = "SERVICE_UNAVAILABLE";
    constructor(message: string, details?: Record<string, any>[], meta?: Record<string, any>) {
        super(message,details,meta)
    }
};