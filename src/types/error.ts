


export interface SerializedErrorResponse {
    success: false;
    statusCode: number;
    error: {
        code: string;
        message: string;
        details?: Record<string, any>[];
    };
    meta: {
        [key: string]: any;
    };
}