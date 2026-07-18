


export type HalLinks = Record<string, { href: string }>;

export interface SerializedErrorResponse {
    success: false;
    statusCode: number;
    _links?: HalLinks;
    error: {
        code: string;
        message: string;
        details?: Record<string, any>[];
    };
    meta: {
        [key: string]: any;
    };
}