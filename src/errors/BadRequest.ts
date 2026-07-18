import { CustomError } from "../configration.js";
import { StatusCodes } from "http-status-codes";


export class BadRequestError extends CustomError {
    statusCode = StatusCodes.BAD_REQUEST;
    code = "BAD_REQUEST";
    constructor(message: string, details?: Record<string, any>[], meta?: Record<string, any>) {
        super(message,details,meta)
    }
}