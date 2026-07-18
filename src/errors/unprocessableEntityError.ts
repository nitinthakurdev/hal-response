import { HalError } from "@/errorConfig";
import { StatusCodes } from "http-status-codes";


export class UnprocessableEntityError extends HalError {
    statusCode = StatusCodes.UNPROCESSABLE_ENTITY;
    code = "UNPROCESSABLE_ENTITY";
    constructor(message: string, details?: Record<string, any>[], meta?: Record<string, any>) {
        super(message,details,meta)
    }
}