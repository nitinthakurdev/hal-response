import { HalError } from "@/errorConfig";
import { StatusCodes } from "http-status-codes";


export class NotFoundError extends HalError {
    statusCode = StatusCodes.NOT_FOUND;
    code = "NOT_FOUND";
    constructor(message: string, details?: Record<string, any>[], meta?: Record<string, any>) {
        super(message,details,meta)
    }
};