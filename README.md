# FINORA – Project 3: Database Integration

FINORA is a stock market dashboard with a backend connected to an SQLite database for persistent data storage.

## Technologies Used
- HTML, CSS, JavaScript
- Node.js
- Express.js
- SQLite

## Database Design

### Stocks Table
- id – Primary Key
- name – Stock name (NOT NULL)
- symbol – Stock symbol (UNIQUE)
- exchange – Stock exchange (NOT NULL)

### Watchlist Table
- id – Primary Key
- stock_id – Foreign Key referencing stocks(id)
- notes – Watchlist notes
- added_at – Timestamp

## CRUD Operations

| Operation | HTTP Method | Endpoint |
|---|---|---|
| Create | POST | /api/watchlist |
| Read | GET | /api/watchlist |
| Update | PUT | /api/watchlist/:id |
| Delete | DELETE | /api/watchlist/:id |

## Other API Endpoints
- GET /api/health
- GET /api/stocks
- GET /api/stocks/:id

## How to Run

1. Install Node.js 24 or later.
2. Open the project folder in VS Code.
3. Open the terminal.
4. Install backend dependencies:

   `cd backend`

   `npm install`

5. Return to the project root:

   `cd ..`

6. Start the server:

   `node backend/server.js`

7. Open http://localhost:5000/api/health

## Database Persistence

The application uses SQLite to store stock and watchlist data in `backend/finora.db`. Watchlist changes remain saved after the server restarts.

## Project Objective

To integrate a backend application with a database and implement Create, Read, Update, and Delete (CRUD) operations with proper data handling.