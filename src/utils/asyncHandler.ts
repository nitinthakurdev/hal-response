import type { Request, Response, NextFunction, RequestHandler } from "express";

/** An async Express controller — the kind of function `AsyncHandler` wraps. */
export type AsyncController = (
    req: Request,
    res: Response,
    next: NextFunction,
) => Promise<unknown>;

/**
 * Wraps an async controller so any thrown error (or rejected promise) is
 * forwarded to Express's error middleware via `next(err)`.
 *
 * Without this, a rejection inside an `async` controller would never reach
 * your `HalError` handler. Wrap every async controller with it:
 *
 *   router.get("/users/:id", AsyncHandler(async (req, res) => {
 *     const user = await db.findUser(req.params.id);
 *     if (!user) throw new NotFoundError("User not found");
 *     res.json(response.ok(user));
 *   }));
 */
export const AsyncHandler = (fn: AsyncController): RequestHandler => {
    return (req, res, next) => {
        Promise.resolve(fn(req, res, next)).catch(next);
    };
};
