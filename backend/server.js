
const express = require("express");
const cors = require("cors");
const db = require("./database");

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

// REQUEST LOGGER
app.use((req, res, next) => {
    console.log("REQUEST:", req.method, req.originalUrl);
    next();
});

// HEALTH CHECK
app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        message: "FINORA API with SQLite is running"
    });
});

// GET ALL STOCKS
app.get("/api/stocks", (req, res) => {
    const stocks = db.prepare(
        "SELECT * FROM stocks ORDER BY id"
    ).all();

    res.json({
        success: true,
        count: stocks.length,
        data: stocks
    });
});

// GET ONE STOCK
app.get("/api/stocks/:id", (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id)) {
        return res.status(400).json({
            success: false,
            message: "Invalid stock ID"
        });
    }

    const stock = db.prepare(
        "SELECT * FROM stocks WHERE id = ?"
    ).get(id);

    if (!stock) {
        return res.status(404).json({
            success: false,
            message: "Stock not found"
        });
    }

    res.json({ success: true, data: stock });
});

// GET WATCHLIST
app.get("/api/watchlist", (req, res) => {
    const watchlist = db.prepare(`
        SELECT
            stocks.id,
            stocks.name,
            stocks.symbol,
            stocks.exchange,
            watchlist.notes,
            watchlist.added_at
        FROM watchlist
        JOIN stocks ON watchlist.stock_id = stocks.id
        ORDER BY watchlist.id DESC
    `).all();

    res.json({
        success: true,
        count: watchlist.length,
        data: watchlist
    });
});

// ADD STOCK TO WATCHLIST
app.post("/api/watchlist", (req, res) => {
    const stockId = Number(req.body.stockId);

    if (!Number.isInteger(stockId)) {
        return res.status(400).json({
            success: false,
            message: "stockId must be a valid number"
        });
    }

    const stock = db.prepare(
        "SELECT * FROM stocks WHERE id = ?"
    ).get(stockId);

    if (!stock) {
        return res.status(404).json({
            success: false,
            message: "Stock does not exist"
        });
    }

    try {
        db.prepare(
            "INSERT INTO watchlist (stock_id) VALUES (?)"
        ).run(stockId);

        res.status(201).json({
            success: true,
            message: "Stock added successfully",
            data: stock
        });
    } catch (error) {
        if (error.code && error.code.startsWith("ERR_SQLITE_CONSTRAINT"))  {
            return res.status(409).json({
                success: false,
                message: "Stock is already in your watchlist"
            });
        }

        throw error;
    }
});

// UPDATE WATCHLIST NOTES
app.put("/api/watchlist/:id", (req, res) => {
    const stockId = Number(req.params.id);
    const notes = req.body.notes;

    if (!Number.isInteger(stockId)) {
        return res.status(400).json({
            success: false,
            message: "Invalid stock ID"
        });
    }

    if (typeof notes !== "string") {
        return res.status(400).json({
            success: false,
            message: "Notes must be text"
        });
    }

    const result = db.prepare(
        "UPDATE watchlist SET notes = ? WHERE stock_id = ?"
    ).run(notes, stockId);

    if (result.changes === 0) {
        return res.status(404).json({
            success: false,
            message: "Stock not found in watchlist"
        });
    }

    res.json({
        success: true,
        message: "Watchlist notes updated successfully"
    });
});

// DELETE STOCK FROM WATCHLIST
app.delete("/api/watchlist/:id", (req, res) => {
    const stockId = Number(req.params.id);

    if (!Number.isInteger(stockId)) {
        return res.status(400).json({
            success: false,
            message: "Invalid stock ID"
        });
    }

    const result = db.prepare(
        "DELETE FROM watchlist WHERE stock_id = ?"
    ).run(stockId);

    if (result.changes === 0) {
        return res.status(404).json({
            success: false,
            message: "Stock not found in watchlist"
        });
    }

    res.json({
        success: true,
        message: "Stock removed successfully"
    });
});

// UNKNOWN API ROUTES
app.use("/api", (req, res) => {
    res.status(404).json({
        success: false,
        message: "API endpoint not found"
    });
});

// ERROR HANDLER
app.use((err, req, res, next) => {
    console.error("SERVER ERROR:", err);

    res.status(500).json({
        success: false,
        message: "Internal server error"
    });
});

// START SERVER
app.listen(PORT, () => {
    console.log(`FINORA API running at http://localhost:${PORT}`);
});
