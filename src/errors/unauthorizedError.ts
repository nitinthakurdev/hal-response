import { HalError } from "@/errorConfig";
import { StatusCodes } from "http-status-codes";


export class UnauthorizedError extends HalError {
    statusCode = StatusCodes.UNAUTHORIZED;
    code = "UNAUTHORIZED";
    constructor(message: string, details?: Record<string, any>[], meta?: Record<string, any>) {
        super(message,details,meta)
    }
};