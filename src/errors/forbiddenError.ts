import { HalError } from "@/errorConfig";
import { StatusCodes } from "http-status-codes";


export class ForbiddenError extends HalError {
    statusCode = StatusCodes.FORBIDDEN;
    code = "FORBIDDEN";
    constructor(message: string, details?: Record<string, any>[], meta?: Record<string, any>) {
        super(message,details,meta)
    }
};