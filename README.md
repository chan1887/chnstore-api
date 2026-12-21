# Example JS API

Zero-dependency REST API built with Node.js `node:http`.

## Folder Structure

```text
api/
├── src/
│   ├── config/        # Environment & app configuration
│   ├── controllers/   # Request handlers & validation
│   ├── models/        # Data access (in-memory store)
│   ├── routes/        # Route definitions
│   ├── utils/         # Shared HTTP helpers
│   ├── app.js         # HTTP server & error handling
│   └── server.js      # Entry point
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## Scripts

```powershell
npm start   # Start the server
npm run dev # Start with auto-reload (Node 18.11+)
```

## Endpoints

- `GET /health`
- `GET /api/items`
- `GET /api/items/:id`
- `POST /api/items`
- `PUT /api/items/:id`
- `DELETE /api/items/:id`
