# hal-response

Typed, consistent HTTP error responses for Node.js APIs. Throw a rich error
class anywhere in your app, then serialize it into a predictable JSON body
for the client.

## Installation

```bash
npm install hal-response
```

Requires Node.js >= 22.

## Quick start

```ts
import { BadRequestError } from "hal-response";

throw new BadRequestError("Invalid request payload", [
  { field: "email", issue: "Email format is invalid" },
]);
```

Catch it in your Express error middleware and serialize it. The handler below
also adds a HAL-style `_links.self` pointing at the URL that failed:

<details open>
<summary><b>TypeScript</b></summary>

```ts
import { HalError } from "hal-response";
import type { Application, Request, Response, NextFunction } from "express";

function errorHandler(app: Application): void {
  app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
    if (err instanceof HalError) {
      res.status(err.statusCode).json(
        err.serialize(req.id, { self: { href: req.originalUrl } })
      );
      return;
    }
    next(err); // not one of ours — let Express handle it
  });
}
```

</details>

<details>
<summary><b>JavaScript</b></summary>

```js
const { HalError } = require("hal-response");

function errorHandler(app) {
  app.use((err, req, res, next) => {
    if (err instanceof HalError) {
      res.status(err.statusCode).json(
        err.serialize(req.id, { self: { href: req.originalUrl } })
      );
      return;
    }
    next(err); // not one of ours — let Express handle it
  });
}
```

</details>

Register it after all your routes: `errorHandler(app)`.

## Response shape

```json
{
  "success": false,
  "statusCode": 400,
  "error": {
    "code": "BAD_REQUEST",
    "message": "Invalid request payload",
    "details": [
      { "field": "email", "issue": "Email format is invalid" }
    ]
  },
  "meta": {
    "requestId": "req_d4e5f6",
    "timestamp": "2026-07-18T10:00:01Z"
  }
}
```

- `error.details` is included only when the error was created with details.
- `meta.requestId` is included only when passed to `serialize()`.
- `meta.timestamp` is always generated (ISO 8601).
- Extra fields passed as the error's `meta` argument are merged into `meta`.
- `_links` (HAL links) is included only when passed as the second argument:
  `serialize(requestId, { self: { href: "/users" } })`.

## API

### `HalError` (abstract)

Base class for all errors. Extend it to create your own error types:

```ts
import { HalError } from "hal-response";
import { StatusCodes } from "http-status-codes";

export class NotFoundError extends HalError {
  statusCode = StatusCodes.NOT_FOUND;
  code = "NOT_FOUND";
}
```

| Member | Description |
| --- | --- |
| `statusCode` | HTTP status code (defined by the subclass) |
| `code` | Machine-readable error code (defined by the subclass) |
| `message` | Human-readable message |
| `details` | Optional array of extra error info (e.g. field validation issues) |
| `meta` | Optional extra fields merged into the response `meta` |
| `isOperational` | Always `true` — marks expected, handled errors |
| `serialize(requestId?, links?)` | Builds the JSON response body shown above |

### Built-in error classes

| Class | Status | Code |
| --- | --- | --- |
| `BadRequestError` | 400 | `BAD_REQUEST` |

### `SerializedErrorResponse`

TypeScript type of the object returned by `serialize()`.

## License

MIT © nitin thakur
