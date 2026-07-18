import { HalError } from "@/errorConfig";
import { StatusCodes } from "http-status-codes";


export class BadGatewayError extends HalError {
    statusCode = StatusCodes.BAD_GATEWAY;
    code = "BAD_GATEWAY";
    constructor(message: string, details?: Record<string, any>[], meta?: Record<string, any>) {
        super(message,details,meta)
    }
};