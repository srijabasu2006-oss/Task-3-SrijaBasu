
const { DatabaseSync } = require("node:sqlite");
const path = require("path");

// Create or open the FINORA database file
const db = new DatabaseSync(
    path.join(__dirname, "finora.db")
);

// Enable foreign key relationships
db.exec("PRAGMA foreign_keys = ON");

// Create STOCKS table
db.exec(`
    CREATE TABLE IF NOT EXISTS stocks (
        id INTEGER PRIMARY KEY,
        name TEXT NOT NULL,
        symbol TEXT NOT NULL UNIQUE,
        exchange TEXT NOT NULL
    )
`);

// Create WATCHLIST table
db.exec(`
    CREATE TABLE IF NOT EXISTS watchlist (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        stock_id INTEGER NOT NULL UNIQUE,
        added_at TEXT DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (stock_id) REFERENCES stocks(id)
            ON DELETE CASCADE
    )
`);
// Add notes column if it does not already exist
const columns = db.prepare("PRAGMA table_info(watchlist)").all();

if (!columns.some(column => column.name === "notes")) {
    db.exec("ALTER TABLE watchlist ADD COLUMN notes TEXT DEFAULT ''");
}
// INITIAL STOCK DATA
const stocks = [
    { id: 1, name: "Reliance Industries", symbol: "RELIANCE", exchange: "NSE" },
    { id: 2, name: "Tata Consultancy Services", symbol: "TCS", exchange: "NSE" },
    { id: 3, name: "HDFC Bank", symbol: "HDFCBANK", exchange: "NSE" },
    { id: 4, name: "Infosys", symbol: "INFY", exchange: "NSE" },
    { id: 5, name: "ICICI Bank", symbol: "ICICIBANK", exchange: "NSE" },
    { id: 6, name: "ITC Limited", symbol: "ITC", exchange: "BSE" },
    { id: 7, name: "Larsen & Toubro", symbol: "LT", exchange: "NSE" },
    { id: 8, name: "State Bank of India", symbol: "SBIN", exchange: "BSE" },
    { id: 9, name: "Bharti Airtel", symbol: "BHARTIARTL", exchange: "NSE" },
    { id: 10, name: "Asian Paints", symbol: "ASIANPAINT", exchange: "BSE" }
];

const insertStock = db.prepare(`
    INSERT OR IGNORE INTO stocks (id, name, symbol, exchange)
    VALUES (?, ?, ?, ?)
`);

for (const stock of stocks) {
    insertStock.run(
        stock.id,
        stock.name,
        stock.symbol,
        stock.exchange
    );
}

console.log("FINORA SQLite database connected successfully!");

module.exports = db;
