# Assignment 2 - Songs API with Express (MVC)

- **Full name:** Nuraly Auyelkhan
- **Group:** SE-2534
- **Last digit of student ID:** 7
- **Variant:** 7 - Songs, `/api/songs`

## Install and run

```bash
npm install
npm start       # node src/server.js
npm run dev     # node --watch src/server.js
```

The server listens on `process.env.PORT` or on port 3000. Data is stored in `data/songs.json`.

## Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/` | API info |
| GET | `/api/songs` | List songs, optional filter `?artist=` (case-insensitive) |
| GET | `/api/songs/:id` | Get one song |
| POST | `/api/songs` | Create a song (201 + `Location` header) |
| PUT | `/api/songs/:id` | Replace a song (all required fields) |
| PATCH | `/api/songs/:id` | Update only the fields sent |
| DELETE | `/api/songs/:id` | Delete a song (204, empty body) |

Song fields: `title` (required), `artist` (required), `genre`, `durationSec` (integer > 0).
An unsupported method on a known path returns 405 with an `Allow` header, an unknown path returns 404.

## Architecture

A request first goes through the request ID middleware (sets `req.id` and the `X-Request-Id` header) and the logger, then `express.json()` parses the body. The router in `src/routes/` matches the method and path and runs the route middleware (for POST, PUT and PATCH this is the validation middleware, which uses the rules exported by the model). The controller in `src/controllers/` reads `req`, calls the model, chooses the status code and sends the JSON response. The model in `src/models/` is the only layer that touches `data/songs.json` (with `fs/promises`) and knows nothing about `req` or `res`. If a middleware or a controller throws or calls `next(err)`, the request jumps straight to the centralized error handler, which is registered last. Requests that match no route reach the not-found middleware first.

## What Express replaced

1. **Reading the body by hand.** In Assignment 1 I collected chunks from the request stream and called `JSON.parse`; now `express.json()` does it.
2. **Own routing.** The `routes` table, `matchPath` and the manual `:id` parsing are replaced by `express.Router()`, `router.route()` and `req.params`.
3. **Parsing the URL and query string.** `new URL(req.url, ...)` and `searchParams` are replaced by `req.query` and `req.originalUrl`.
4. **Sending responses.** Manual `res.writeHead(...)`, the `Content-Type` header and `JSON.stringify` are replaced by `res.status().json()` and `res.set()`.
5. **Catching async errors.** The `try/catch` around every handler is not needed: Express 5 passes errors from rejected promises in async handlers to the error handler automatically.
6. **405 and 404 plumbing.** Checking the method for every path by hand is replaced by `router.route(path).all(...)` and a catch-all middleware.