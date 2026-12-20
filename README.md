# Assignment 1 - Server-Side Programming Fundamentals with Node.js

- **Full name:** Balakhazy Askar
- **Group:** SE-2532
- **Student ID:** 251764 (last digit: 4)
- **Variant:** 4 - Products (`/api/products`)

A small JSON API built with pure Node.js (no frameworks, no dependencies). Data is stored in `data/products.json`.

## Install and run

```bash
npm install     # nothing to download, there are no dependencies
npm start       # runs the server on http://localhost:3000 (or process.env.PORT)
npm run dev     # runs the server with auto-restart (node --watch)
```

## Product fields

| Field | Rule |
|-------|------|
| name | non-empty string |
| category | non-empty string |
| price | number, >= 0 |
| inStock | boolean |

The server sets `id`, `createdAt` and `updatedAt` itself.

## Endpoints

| Method | Path | Action | Example |
|--------|------|--------|---------|
| GET | `/` | API info | `curl http://localhost:3000/` |
| GET | `/api/products` | List products, optional `?category=` filter | `curl "http://localhost:3000/api/products?category=electronics"` |
| GET | `/api/products/:id` | Get one product | `curl http://localhost:3000/api/products/<id>` |
| POST | `/api/products` | Create a product | `curl -X POST http://localhost:3000/api/products -H "Content-Type: application/json" -d '{"name":"Desk Lamp","category":"Home","price":25,"inStock":true}'` |
| PUT | `/api/products/:id` | Replace a product | `curl -X PUT http://localhost:3000/api/products/<id> -H "Content-Type: application/json" -d '{"name":"Desk Lamp Pro","category":"Home","price":35,"inStock":false}'` |
| PATCH | `/api/products/:id` | Update only the sent fields | `curl -X PATCH http://localhost:3000/api/products/<id> -H "Content-Type: application/json" -d '{"price":30}'` |
| DELETE | `/api/products/:id` | Delete a product | `curl -X DELETE http://localhost:3000/api/products/<id>` |

## Project structure

- `src/server.js` - creates the server, logs requests, handles errors
- `src/router.js` - matches method and path to a handler
- `src/handlers.js` - one function per endpoint
- `src/storage.js` - reads and writes the JSON file
- `src/validate.js` - validation rules for products
- `src/utils.js` - `sendJson`, `sendError`, `parseBody`, `HttpError`

## AI usage statement
AI(Gemini) was used to explain the assignment requirements, identify errors in my code,
and check its compliance with the assessment criteria
