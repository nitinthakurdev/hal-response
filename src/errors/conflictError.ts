import { HalError } from "@/errorConfig";
import { StatusCodes } from "http-status-codes";


export class ConflictError extends HalError {
    statusCode = StatusCodes.CONFLICT;
    code = "CONFLICT";
    constructor(message: string, details?: Record<string, any>[], meta?: Record<string, any>) {
        super(message,details,meta)
    }
};