import type { HalSuccessConfig, SerializedSuccessResponse, SerializeOptions } from "@/types/success";
import { StatusCodes } from "http-status-codes";


/**
 * Builder for successful responses.
 *
 * Configure it once per controller with a `service` name, then reuse that
 * single instance to serialize every success payload into a consistent JSON
 * envelope — the counterpart to `HalError` on the error side.
 *
 *    top of Controller file 
 *   const response = new HalSuccess({ service: "userService" });
 *   res.json(response.ok(user));
 */
export class HalSuccess {
    public service?: string | undefined;

    constructor(config: HalSuccessConfig = {}) {
        this.service = config.service;
    }

    /**
     * Builds the JSON success body. `service` (when configured) sits at the
     * top level after `success`, followed by the optional human-readable
     * `message`; `service`, `message`, `_links`, extra `meta` fields and
     * `requestId` are all included only when present.
     */
    serialize<T>(
        data: T,
        statusCode: number = StatusCodes.OK,
        opts?: SerializeOptions,
    ): SerializedSuccessResponse<T> {
        return {
            success: true,
            statusCode,
            ...(this.service ? { service: this.service } : {}),
            ...(opts?.message ? { message: opts.message } : {}),
            ...(opts?.links ? { _links: opts.links } : {}),
            data,
            meta: {
                ...(opts?.meta ?? {}),
                ...(opts?.requestId ? { requestId: opts.requestId } : {}),
                timestamp: new Date().toISOString(),
            },
        };
    }

    /** 200 OK — GET, or a successful update (PUT/PATCH). */
    ok<T>(data: T, opts?: SerializeOptions): SerializedSuccessResponse<T> {
        return this.serialize(data, StatusCodes.OK, opts);
    }

    /** 201 Created — a POST that created a new resource. */
    created<T>(data: T, opts?: SerializeOptions): SerializedSuccessResponse<T> {
        return this.serialize(data, StatusCodes.CREATED, opts);
    }

    /** 202 Accepted — request queued for async/background processing. */
    accepted<T>(data: T, opts?: SerializeOptions): SerializedSuccessResponse<T> {
        return this.serialize(data, StatusCodes.ACCEPTED, opts);
    }

    /** 204 No Content — success with nothing to return (e.g. DELETE). */
    noContent(opts?: SerializeOptions): SerializedSuccessResponse<null> {
        return this.serialize(null, StatusCodes.NO_CONTENT, opts);
    }

    /** 206 Partial Content — range requests (streaming, resumable downloads). */
    partialContent<T>(data: T, opts?: SerializeOptions): SerializedSuccessResponse<T> {
        return this.serialize(data, StatusCodes.PARTIAL_CONTENT, opts);
    }
}
