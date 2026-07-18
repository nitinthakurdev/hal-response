import { HalError } from "@/errorConfig";
import { StatusCodes } from "http-status-codes";


export class InternalServerError extends HalError {
    statusCode = StatusCodes.INTERNAL_SERVER_ERROR;
    code = "INTERNAL_SERVER_ERROR";
    constructor(message: string, details?: Record<string, any>[], meta?: Record<string, any>) {
        super(message,details,meta)
    }
};