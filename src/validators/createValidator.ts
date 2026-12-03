import type { Request, Response, NextFunction, RequestHandler } from "express";
import { UnprocessableEntityError } from "@/errors/unprocessableEntityError";

/** Part of the request being validated. */
export type RequestPart = "body" | "params" | "query";

/** One entry of `error.details` when validation fails. */
export interface ValidationIssue {
    field: string;
    message: string;
    location: RequestPart;
}

/** Which parts of the request to validate. Every key is optional. */
export interface ValidatorSchemas<S> {
    body?: S | null;
    params?: S | null;
    query?: S | null;
}

/** Result of running one schema, normalized across libraries. */
export type ValidationResult =
    | { ok: true; data: unknown }
    | { ok: false; issues: { field: string; message: string }[] };

/** Library-specific step: validate `data` with `schema`. */
export type SchemaRunner<S> = (schema: S, data: unknown) => Promise<ValidationResult>;

/** Turns a path like `["address", 0, "city"]` into `"address.0.city"`. */
export const toField = (path: readonly PropertyKey[] | string | undefined): string =>
    Array.isArray(path) ? path.map(String).join(".") : String(path ?? "");

const PARTS: RequestPart[] = ["body", "params", "query"];

/**
 * Builds an Express validation middleware from a library-specific runner.
 * Shared by zodValidator, yupValidator, joiValidator and vineValidator.
 *
 * - Valid: cleaned values replace req.body / req.params / req.query.
 * - Invalid: forwards an UnprocessableEntityError (422) whose `details` lists every
 *   problem as `{ field, message, location }`.
 */
export const createValidator = <S>(run: SchemaRunner<S>) =>
    (schemas: ValidatorSchemas<S>): RequestHandler =>
        async (req: Request, _res: Response, next: NextFunction) => {
            try {
                const issues: ValidationIssue[] = [];

                for (const part of PARTS) {
                    const schema = schemas[part];
                    if (!schema) continue;

                    const result = await run(schema, req[part] ?? {});
                    if (!result.ok) {
                        issues.push(...result.issues.map((i) => ({ ...i, location: part })));
                    } else if (part === "query") {
                        // Express 5 recomputes req.query on every read, so a plain
                        // assignment is lost; store the validated value as an own property.
                        Object.defineProperty(req, "query", {
                            value: result.data,
                            writable: true,
                            configurable: true,
                            enumerable: true,
                        });
                    } else {
                        (req as any)[part] = result.data;
                    }
                }

                if (issues.length) return next(new UnprocessableEntityError("Validation failed", issues));
                next();
            } catch (error) {
                next(error); // not a validation error (e.g. a bug in a custom rule)
            }
        };
