import { HalError } from "@/errorConfig";
import { StatusCodes } from "http-status-codes";


export class NotImplementedError extends HalError {
    statusCode = StatusCodes.NOT_IMPLEMENTED;
    code = "NOT_IMPLEMENTED";
    constructor(message: string, details?: Record<string, any>[], meta?: Record<string, any>) {
        super(message,details,meta)
    }
};