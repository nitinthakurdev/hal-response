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

Catch it in your error middleware and serialize it:

```ts
import { CustomError } from "hal-response";

app.use((err, req, res, next) => {
  if (err instanceof CustomError) {
    return res
      .status(err.statusCode)
      .json(err.serilizedErrorResponse(req.id));
  }
  next(err);
});
```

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
- `meta.requestId` is included only when passed to `serilizedErrorResponse()`.
- `meta.timestamp` is always generated (ISO 8601).
- Extra fields passed as the error's `meta` argument are merged into `meta`.

## API

### `CustomError` (abstract)

Base class for all errors. Extend it to create your own error types:

```ts
import { CustomError } from "hal-response";
import { StatusCodes } from "http-status-codes";

export class NotFoundError extends CustomError {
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
| `serilizedErrorResponse(requestId?)` | Builds the JSON response body shown above |

### Built-in error classes

| Class | Status | Code |
| --- | --- | --- |
| `BadRequestError` | 400 | `BAD_REQUEST` |

### `SerializedErrorResponse`

TypeScript type of the object returned by `serilizedErrorResponse()`.

## License

MIT © nitin thakur
