# hal-response

Typed, consistent HTTP responses for Node.js / Express APIs.

Every reply, success or error, uses **the same JSON shape**, so your frontend
only needs to understand one format.

- **`HalSuccess`**: builds success responses
- **`HalError`** and **13 ready-made error classes**: throw these for failures
- **`AsyncHandler`**: wraps async controllers so thrown errors reach your error middleware
- **`zodValidator` / `yupValidator` / `joiValidator` / `vineValidator`**: validate
  `body`, `params` and `query`, and reply with a 422 in the same format

```bash
npm install hal-response
```

Requires **Node.js >= 24** and **Express 5**.

## Table of contents

- [Response format](#response-format)
  - [Success response](#success-response)
  - [Error response](#error-response)
  - [Which fields are always present?](#which-fields-are-always-present)
- [Quick start](#quick-start)
- [Success responses](#success-responses)
- [Errors](#errors)
- [AsyncHandler](#asynchandler)
- [Request validation](#request-validation): `zodValidator`, `yupValidator`, `joiValidator`, `vineValidator`
- [Logger](#logger)
- [API reference](#api-reference)

---

## Response format

Every response has `success`, `statusCode` and `meta.timestamp`. The client can
check `success` to decide what to do:

```ts
if (body.success) {
  console.log(body.data);          // success
} else {
  console.log(body.error.message); // error
}
```

### Success response

**Minimal.** `new HalSuccess().ok(user)` gives:

```json
{
  "success": true,
  "statusCode": 200,
  "data": { "id": 1, "name": "Nitin" },
  "meta": { "timestamp": "2026-07-18T10:00:01.000Z" }
}
```

**Full.** Every optional field is set:

```ts
const response = new HalSuccess({ service: "userService" });

response.ok(user, {
  message: "User fetched",
  links: { self: { href: "/users/1" } },
  requestId: "req_1",
  meta: { cached: false },
});
```

```json
{
  "success": true,
  "statusCode": 200,
  "service": "userService",
  "message": "User fetched",
  "_links": { "self": { "href": "/users/1" } },
  "data": { "id": 1, "name": "Nitin" },
  "meta": {
    "cached": false,
    "requestId": "req_1",
    "timestamp": "2026-07-18T10:00:01.000Z"
  }
}
```

### Error response

**Minimal.** `throw new NotFoundError("User not found")` gives:

```json
{
  "success": false,
  "statusCode": 404,
  "error": {
    "code": "NOT_FOUND",
    "message": "User not found"
  },
  "meta": { "timestamp": "2026-07-18T10:00:01.000Z" }
}
```

**Full.** With `details`, `meta`, `_links` and a `requestId`:

```ts
throw new BadRequestError(
  "Invalid request payload",
  [{ field: "email", issue: "Email format is invalid" }], // details
  { attemptId: "abc123" }                                  // meta
);
// in the error middleware:
err.serialize({ self: { href: "/users" } }, "req_1");      // links, requestId
```

```json
{
  "success": false,
  "statusCode": 400,
  "_links": { "self": { "href": "/users" } },
  "error": {
    "code": "BAD_REQUEST",
    "message": "Invalid request payload",
    "details": [{ "field": "email", "issue": "Email format is invalid" }]
  },
  "meta": {
    "attemptId": "abc123",
    "requestId": "req_1",
    "timestamp": "2026-07-18T10:00:01.000Z"
  }
}
```

### Which fields are always present?

Optional fields are **left out of the JSON completely** when you don't provide
them. They never appear as `null` or `undefined`.

**Success**

| Field            | Present?     | Comes from                                   |
| ---------------- | ------------ | -------------------------------------------- |
| `success`        | Always       | Always `true`                                |
| `statusCode`     | Always       | The method you call (`ok` = 200, ...)        |
| `service`        | Optional     | `new HalSuccess({ service })`                |
| `message`        | Optional     | `opts.message` (left out if empty string)    |
| `_links`         | Optional     | `opts.links`                                 |
| `data`           | Always       | First argument (`null` for `noContent`)      |
| `meta.requestId` | Optional     | `opts.requestId`                             |
| `meta.*` (yours) | Optional     | `opts.meta`                                  |
| `meta.timestamp` | Always       | Generated automatically                      |

**Error**

| Field            | Present?     | Comes from                                    |
| ---------------- | ------------ | --------------------------------------------- |
| `success`        | Always       | Always `false`                                |
| `statusCode`     | Always       | The error class (`NotFoundError` = 404, ...)  |
| `_links`         | Optional     | 1st argument of `err.serialize(links)`        |
| `error.code`     | Always       | The error class (`"NOT_FOUND"`, ...)          |
| `error.message`  | Always       | 1st constructor argument                      |
| `error.details`  | Optional     | 2nd constructor argument (left out if `[]`)   |
| `meta.requestId` | Optional     | 2nd argument of `err.serialize(links, id)`    |
| `meta.*` (yours) | Optional     | 3rd constructor argument                      |
| `meta.timestamp` | Always       | Generated automatically                       |

> `timestamp` and `requestId` are written last, so a `timestamp` or
> `requestId` key inside your own `meta` is overwritten.

---

## Quick start

```ts
import express, { type Request, type Response, type NextFunction } from "express";
import { z } from "zod";
import {
  HalSuccess,
  HalError,
  AsyncHandler,
  zodValidator,
  NotFoundError,
  InternalServerError,
} from "hal-response";

const app = express();
app.use(express.json());

// 1. Create one success builder per controller/service (service is optional)
const response = new HalSuccess({ service: "userService" });

// 2. Wrap every async controller with AsyncHandler
app.get(
  "/users/:id",
  AsyncHandler(async (req, res) => {
    const user = await db.findUser(req.params.id);
    if (!user) throw new NotFoundError("User not found"); // -> 404

    const body = response.ok(user);
    res.status(body.statusCode).json(body);
  })
);

// 3. Validate input before the controller (or yupValidator / joiValidator / vineValidator)
app.post(
  "/users",
  zodValidator({ body: z.object({ email: z.string().email() }) }), // invalid -> 422
  AsyncHandler(async (req, res) => {
    const user = await db.createUser(req.body); // req.body is already validated
    res.status(201).json(response.created(user));
  })
);

// 4. Register ONE error middleware, AFTER all routes
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err);

  if (err instanceof HalError) {
    res.status(err.statusCode).json(err.serialize());
  } else {
    // unknown error (bug, DB crash...): reply with a 500 in the same format
    const fallback = new InternalServerError("Something went wrong");
    res.status(fallback.statusCode).json(fallback.serialize());
  }
});
```

> **Tip:** use `res.status(body.statusCode)` so the HTTP status always matches
> the `statusCode` in the body.

---

## Success responses

### 1. Create the builder once

```ts
import { HalSuccess } from "hal-response";

const response = new HalSuccess({ service: "userService" }); // with service name
const plain    = new HalSuccess();                           // without service name
```

### 2. Call a method in your controller

| Method                          | Status | Use it for                                  |
| ------------------------------- | ------ | ------------------------------------------- |
| `ok(data, opts?)`               | 200    | GET, or a successful update (PUT/PATCH)     |
| `created(data, opts?)`          | 201    | POST that created something                 |
| `accepted(data, opts?)`         | 202    | Job queued for background processing        |
| `noContent(opts?)`              | 204    | Success with nothing to return (see note)   |
| `partialContent(data, opts?)`   | 206    | Range requests (streaming, downloads)       |
| `serialize(data, status?, opts?)` | any  | Any other status code (default 200)         |

```ts
export const createUser = AsyncHandler(async (req, res) => {
  const user = await db.createUser(req.body);
  res.status(201).json(
    response.created(user, { message: "User created" })
  );
});
```

### 3. Options (`opts`): all optional

| Option      | Type                                | Goes to          |
| ----------- | ----------------------------------- | ---------------- |
| `message`   | `string`                            | `message`        |
| `links`     | `Record<string, { href: string }>`  | `_links`         |
| `requestId` | `string`                            | `meta.requestId` |
| `meta`      | `Record<string, any>`               | merged into `meta` |

```ts
response.ok(users, {
  message: "Users fetched",
  links: { self: { href: "/users" }, next: { href: "/users?page=2" } },
  requestId: req.headers["x-request-id"] as string,
  meta: { total: 128, page: 1 },
});
```

> **Note on `noContent()` (204):** by HTTP rules a 204 response has **no body**,
> so Express drops the JSON and the client gets nothing. If the client needs the
> envelope (for example `message: "User deleted"`), use `ok(null, { message })`
> with status 200 instead.

---

## Errors

### Throwing an error

All error classes take the same arguments. Only `message` is required:

```ts
new BadRequestError(message, details?, meta?)
```

| Argument  | Type                    | Required | Goes to          |
| --------- | ----------------------- | -------- | ---------------- |
| `message` | `string`                | Yes      | `error.message`  |
| `details` | `Record<string, any>[]` | No       | `error.details`  |
| `meta`    | `Record<string, any>`   | No       | merged into `meta` |

```ts
import { NotFoundError, UnprocessableEntityError, TooManyRequestsError } from "hal-response";

// just a message
throw new NotFoundError("User not found");

// message + details + meta
throw new UnprocessableEntityError(
  "Validation failed",
  [
    { field: "email", issue: "Email format is invalid" },
    { field: "age", issue: "Must be 18 or older" },
  ],
  { attemptId: "abc123" }
);

// message + meta, no details: pass undefined for details
throw new TooManyRequestsError("Slow down", undefined, { retryAfter: 30 });
```

### The error middleware

Register **one** handler, **after all routes**. It does two things:

1. A `HalError` (anything you threw) is sent as-is, with its own status.
2. Any other error (a bug, a DB crash, a library error) is sent as a
   **500 in the same format**, so the client never receives a different shape.

`err.serialize(links?, requestId?)`: both arguments are optional.

<details open>
<summary><b>TypeScript</b></summary>

```ts
import { HalError, InternalServerError } from "hal-response";
import type { Request, Response, NextFunction } from "express";

export function errorHandler(err: Error, _req: Request, res: Response, _next: NextFunction) {
  console.error(err); // log every error on the server

  if (err instanceof HalError) {
    // 1. expected error you threw (NotFoundError, BadRequestError, ...)
    res.status(err.statusCode).json(err.serialize());
  } else {
    // 2. unexpected error: hide internals, reply with a 500 in the same format
    const fallback = new InternalServerError("Something went wrong");
    res.status(fallback.statusCode).json(fallback.serialize());
  }
}

// app.use(errorHandler); // register LAST
```

</details>

<details>
<summary><b>JavaScript</b></summary>

```js
const { HalError, InternalServerError } = require("hal-response");

function errorHandler(err, _req, res, _next) {
  console.error(err);

  if (err instanceof HalError) {
    res.status(err.statusCode).json(err.serialize());
  } else {
    const fallback = new InternalServerError("Something went wrong");
    res.status(fallback.statusCode).json(fallback.serialize());
  }
}

module.exports = { errorHandler };
```

</details>

<details>
<summary><b>With HAL links and a request id (optional)</b></summary>

```ts
if (err instanceof HalError) {
  res.status(err.statusCode).json(
    err.serialize(
      { self: { href: req.originalUrl } },     // -> _links
      req.headers["x-request-id"] as string    // -> meta.requestId
    )
  );
}
```

</details>

> Why not write the 500 body by hand? `InternalServerError` gives you the same
> envelope as every other error, including `meta.timestamp`, so the client
> handles all errors the same way. Don't send `err.message` from unknown
> errors to the client, because it can leak internal details.

### Built-in error classes

| Class                      | Status | `error.code`            |
| -------------------------- | ------ | ----------------------- |
| `BadRequestError`          | 400    | `BAD_REQUEST`           |
| `UnauthorizedError`        | 401    | `UNAUTHORIZED`          |
| `ForbiddenError`           | 403    | `FORBIDDEN`             |
| `NotFoundError`            | 404    | `NOT_FOUND`             |
| `ConflictError`            | 409    | `CONFLICT`              |
| `PayloadTooLargeError`     | 413    | `PAYLOAD_TOO_LARGE`     |
| `UnprocessableEntityError` | 422    | `UNPROCESSABLE_ENTITY`  |
| `TooManyRequestsError`     | 429    | `RATE_LIMITED`          |
| `InternalServerError`      | 500    | `INTERNAL_SERVER_ERROR` |
| `NotImplementedError`      | 501    | `NOT_IMPLEMENTED`       |
| `BadGatewayError`          | 502    | `BAD_GATEWAY`           |
| `ServiceUnavailableError`  | 503    | `SERVICE_UNAVAILABLE`   |
| `GatewayTimeoutError`      | 504    | `GATEWAY_TIMEOUT`       |

### Custom error classes

Extend `HalError` and set `statusCode` and `code`:

```ts
import { HalError } from "hal-response";

export class PaymentRequiredError extends HalError {
  statusCode = 402;
  code = "PAYMENT_REQUIRED";
}

throw new PaymentRequiredError("Subscription expired");
```

---

## AsyncHandler

When an `async` controller throws, the error does not reach your error
middleware on its own. `AsyncHandler` catches it and calls `next(err)`.

```ts
import { AsyncHandler, NotFoundError } from "hal-response";

router.get(
  "/users/:id",
  AsyncHandler(async (req, res) => {
    const user = await db.findUser(req.params.id);
    if (!user) throw new NotFoundError("User not found"); // goes to error middleware
    res.json(response.ok(user));
  })
);
```

**Rule: wrap every async controller with `AsyncHandler`.**

### Using database transactions

`AsyncHandler` does not know about your transaction, so **roll back before the
error leaves the controller**. Catch, roll back, then **throw the error again**
so it still reaches the middleware.

<details open>
<summary><b>Mongoose (manual rollback)</b></summary>

```ts
import mongoose from "mongoose";
import { AsyncHandler, HalSuccess, ConflictError } from "hal-response";

const response = new HalSuccess({ service: "walletService" });

export const transfer = AsyncHandler(async (req, res) => {
  const { from, to, amount } = req.body;
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const sender = await Wallet.findById(from).session(session);
    if (sender.balance < amount) throw new ConflictError("Insufficient balance");

    await Wallet.updateOne({ _id: from }, { $inc: { balance: -amount } }, { session });
    await Wallet.updateOne({ _id: to },   { $inc: { balance:  amount } }, { session });

    await session.commitTransaction();
    res.status(200).json(response.ok({ from, to, amount }));
  } catch (err) {
    await session.abortTransaction(); // 1. undo changes
    throw err;                        // 2. throw again so the middleware receives it
  } finally {
    session.endSession();             // 3. always release the session
  }
});
```

</details>

<details>
<summary><b>Prisma (automatic rollback)</b></summary>

```ts
import { AsyncHandler, HalSuccess, ConflictError } from "hal-response";

const response = new HalSuccess({ service: "walletService" });

export const transfer = AsyncHandler(async (req, res) => {
  const { from, to, amount } = req.body;

  // Prisma rolls back automatically when the callback throws
  const result = await prisma.$transaction(async (tx) => {
    const sender = await tx.wallet.findUnique({ where: { id: from } });
    if (sender.balance < amount) throw new ConflictError("Insufficient balance");

    await tx.wallet.update({ where: { id: from }, data: { balance: { decrement: amount } } });
    await tx.wallet.update({ where: { id: to },   data: { balance: { increment: amount } } });
    return { from, to, amount };
  });

  res.status(200).json(response.ok(result));
});
```

</details>

---

## Request validation

One Express middleware per schema library. Pick the one you use:

| Function          | Library | Install                |
| ----------------- | ------- | ---------------------- |
| `zodValidator`    | zod     | `npm i zod`            |
| `yupValidator`    | yup     | `npm i yup`            |
| `joiValidator`    | joi     | `npm i joi`            |
| `vineValidator`   | VineJS  | `npm i @vinejs/vine`   |

hal-response doesn't depend on any of these libraries. Install only the one you use.

All four take the same argument. Every key is optional, so pass only what you
want to check:

```ts
zodValidator({ body?, params?, query? })
```

- **Valid:** the cleaned values replace `req.body` / `req.params` / `req.query`
  (unknown keys removed, `"20"` converted to `20` where the schema says number), then
  your controller runs.
- **Invalid:** it throws an `UnprocessableEntityError` (422) listing **every** problem, and
  your [error middleware](#the-error-middleware) sends it in the standard format.

### Error response

Every validator returns the same shape:

```json
{
  "success": false,
  "statusCode": 422,
  "error": {
    "code": "UNPROCESSABLE_ENTITY",
    "message": "Validation failed",
    "details": [
      { "field": "email", "message": "Invalid email address", "location": "body" },
      { "field": "id", "message": "Invalid input: expected number, received NaN", "location": "params" }
    ]
  },
  "meta": { "timestamp": "2026-07-18T10:00:01.000Z" }
}
```

| Detail key | Meaning                                                  |
| ---------- | -------------------------------------------------------- |
| `field`    | Path of the invalid value (`"email"`, `"address.city"`) |
| `message`  | The library's own error message                          |
| `location` | Where it was found: `"body"`, `"params"` or `"query"`    |

### Examples

<details open>
<summary><b>zod: <code>zodValidator</code></b></summary>

```ts
import { z } from "zod";
import { zodValidator, AsyncHandler } from "hal-response";

const createUser = z.object({
  email: z.string().email(),
  age: z.coerce.number().min(18),
});

router.post("/users", zodValidator({ body: createUser }), AsyncHandler(createUserController));
```

</details>

<details>
<summary><b>yup: <code>yupValidator</code></b></summary>

```ts
import * as yup from "yup";
import { yupValidator, AsyncHandler } from "hal-response";

const createUser = yup.object({
  email: yup.string().email().required(),
  age: yup.number().min(18).required(),
});

router.post("/users", yupValidator({ body: createUser }), AsyncHandler(createUserController));
```

</details>

<details>
<summary><b>joi: <code>joiValidator</code></b></summary>

```ts
import Joi from "joi";
import { joiValidator, AsyncHandler } from "hal-response";

const createUser = Joi.object({
  email: Joi.string().email().required(),
  age: Joi.number().min(18).required(),
});

router.post("/users", joiValidator({ body: createUser }), AsyncHandler(createUserController));
```

</details>

<details>
<summary><b>VineJS: <code>vineValidator</code></b></summary>

VineJS needs a **compiled** validator: wrap the schema in `vine.compile()`.

```ts
import vine from "@vinejs/vine";
import { vineValidator, AsyncHandler } from "hal-response";

const createUser = vine.compile(
  vine.object({
    email: vine.string().email(),
    age: vine.number().min(18),
  })
);

router.post("/users", vineValidator({ body: createUser }), AsyncHandler(createUserController));
```

</details>

### Body, params and query together

```ts
router.put(
  "/users/:id",
  zodValidator({
    params: z.object({ id: z.coerce.number() }),
    query: z.object({ notify: z.coerce.boolean().optional() }),
    body: z.object({ name: z.string().min(2) }),
  }),
  AsyncHandler(updateUserController)
);
```

All three are checked, and errors from all of them come back in one response.

> **Defaults:** `yupValidator` and `joiValidator` run with `abortEarly: false`
> (report every error) and `stripUnknown: true` (remove unknown keys). zod and
> VineJS remove unknown keys by default.

### Another library? Use `createValidator`

All four validators are built with `createValidator`. Give it a function that
validates one value and returns `{ ok: true, data }` or `{ ok: false, issues }`:

```ts
import { createValidator } from "hal-response";

export const myValidator = createValidator<MySchema>(async (schema, data) => {
  const result = await schema.check(data);
  return result.valid
    ? { ok: true, data: result.value }
    : { ok: false, issues: result.errors.map((e) => ({ field: e.path, message: e.text })) };
});
```

---

## Logger

`createLogger` gives you a colored console logger (built on [winston](https://github.com/winstonjs/winston)).
Every line it writes is tagged with the service name and/or filename you pass, so you can tell
where a log came from.

```ts
import { createLogger } from "hal-response";

const logger = createLogger({ service: "server", filename: "app.ts" });

logger.info("Server running on port 5000");
logger.error(new Error("Database connection failed"));
logger.warn("Slow query", { durationMs: 1200 });
```

Output:

```
INFO:
    message: "Server running on port 5000"
    service: "server"
    filename: "app.ts"
WARN:
    message: "Slow query"
    service: "server"
    filename: "app.ts"
    durationMs: 1200
```

Levels are colored: `error` red, `warn` yellow, `info` green, `http` magenta, `debug` cyan.
For an `Error`, the stack trace is logged.

### Options: all optional

| Option     | Type     | Logged as  | Example         |
| ---------- | -------- | ---------- | --------------- |
| `service`  | `string` | `service`  | `"auth"`        |
| `filename` | `string` | `filename` | `"userRoute.ts"`|

```ts
createLogger("server");                                  // service only (shorthand)
createLogger({ service: "server" });                     // service only
createLogger({ filename: "db.ts" });                     // filename only
createLogger({ service: "server", filename: "app.ts" }); // both
createLogger();                                          // no tags
```

Extra fields you pass in a log call are printed under the message:

```ts
logger.info("User created", { userId: 42 });
```

### Log level

Set the `LOG_LEVEL` environment variable to choose which levels are printed
(default `info`). Levels, from most to least important: `error`, `warn`, `info`, `http`, `debug`.

```bash
LOG_LEVEL=debug node app.js   # print everything
LOG_LEVEL=error node app.js   # print errors only
```

Uncaught exceptions and unhandled promise rejections are logged too, and do not exit the process.

---

## API reference

### `createLogger(options?)`

`(options?: string | { service?: string; filename?: string }) => Logger`. Returns a winston
`Logger` that tags every line with `service` and/or `filename`. A string is the service name.
See [Logger](#logger).

### `HalError` (abstract class)

| Member                            | Description                                   |
| --------------------------------- | --------------------------------------------- |
| `statusCode`                      | HTTP status, set by the subclass              |
| `code`                            | Machine-readable code, set by the subclass    |
| `message`                         | Human-readable message                        |
| `details?`                        | Optional array of extra info                  |
| `meta?`                           | Optional extras merged into response `meta`   |
| `isOperational`                   | Always `true`: marks an expected error        |
| `serialize(links?, requestId?)`   | Returns the error JSON body                   |

### `HalSuccess`

| Member                               | Description                          |
| ------------------------------------ | ------------------------------------ |
| `new HalSuccess(config?)`            | `config` = `{ service?: string }`    |
| `ok(data, opts?)`                    | 200                                  |
| `created(data, opts?)`               | 201                                  |
| `accepted(data, opts?)`              | 202                                  |
| `noContent(opts?)`                   | 204 (`data` is `null`)               |
| `partialContent(data, opts?)`        | 206                                  |
| `serialize(data, statusCode?, opts?)`| Any status (default 200)             |

### `AsyncHandler(fn)`

Wraps an async Express controller and sends any error to `next(err)`.

### `zodValidator` / `yupValidator` / `joiValidator` / `vineValidator`

`(schemas: { body?, params?, query? }) => RequestHandler`. Validates the request
and throws an `UnprocessableEntityError` (422) with `details: { field, message, location }[]`
on failure.

### `createValidator(runner)`

Builds a validator like the four above for any schema library.

### Exported types

| Type                           | Description                               |
| ------------------------------ | ----------------------------------------- |
| `SerializedSuccessResponse<T>` | Shape of a success body                   |
| `SerializedErrorResponse`      | Shape of an error body                    |
| `HalLinks`                     | `Record<string, { href: string }>`        |
| `HalSuccessConfig`             | `{ service?: string }`                    |
| `SerializeOptions`             | `{ message?, links?, requestId?, meta? }` |
| `AsyncController`              | `(req, res, next) => Promise<unknown>`    |
| `LoggerOptions`                | `{ service?, filename? }`                 |
| `ValidatorSchemas<S>`          | `{ body?, params?, query? }`              |
| `ValidationIssue`              | `{ field, message, location }`            |
| `ValidationResult`             | What a `createValidator` runner returns   |
| `SchemaRunner<S>`              | `(schema, data) => Promise<ValidationResult>` |
| `RequestPart`                  | `"body" \| "params" \| "query"`           |
| `ZodSchema`, `YupSchema`, `JoiSchema`, `VineSchema` | Schema shapes each validator accepts |

---

## License

MIT © nitin thakur
