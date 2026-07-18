import { HalError } from "@/errorConfig";
import { StatusCodes } from "http-status-codes";


export class GatewayTimeoutError extends HalError {
    statusCode = StatusCodes.GATEWAY_TIMEOUT;
    code = "GATEWAY_TIMEOUT";
    constructor(message: string, details?: Record<string, any>[], meta?: Record<string, any>) {
        super(message,details,meta)
    }
};