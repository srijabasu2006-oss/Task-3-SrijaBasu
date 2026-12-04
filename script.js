
/* ==========================================
   FINORA - FRONTEND WITH BACKEND API
   ========================================== */

/* 1. BACKEND CONFIGURATION */

const API_BASE = "http://localhost:5000/api";

const stockDetails = {
    RELIANCE: {
        price: 1425.50,
        change: 1.25,
        sector: "Energy"
    },
    TCS: {
        price: 3850.20,
        change: 0.85,
        sector: "Information Technology"
    },
    HDFCBANK: {
        price: 1680.40,
        change: -0.45,
        sector: "Banking"
    },
    INFY: {
        price: 1540.75,
        change: 1.80,
        sector: "Information Technology"
    },
    ICICIBANK: {
        price: 1245.60,
        change: 0.65,
        sector: "Banking"
    },
    ITC: {
        price: 435.25,
        change: -0.35,
        sector: "FMCG"
    },
    LT: {
        price: 3520.80,
        change: 1.10,
        sector: "Infrastructure"
    },
    SBIN: {
        price: 765.30,
        change: -0.70,
        sector: "Banking"
    },
    BHARTIARTL: {
        price: 1685.25,
        change: 0.95,
        sector: "Telecommunications"
    },
    ASIANPAINT: {
        price: 2290.40,
        change: -0.60,
        sector: "Consumer Goods"
    }
};


/* 2. APPLICATION STATE */

let stocks = [];
let watchlist = [];
let selectedRange = "1D";


/* 3. SELECT PAGE ELEMENTS */

const stockTableBody = document.getElementById("stockTableBody");
const stockSearch = document.getElementById("stockSearch");
const emptyMessage = document.getElementById("emptyMessage");
const watchlistGrid = document.getElementById("watchlistGrid");
const watchCount = document.getElementById("watchCount");

const sidebar = document.getElementById("sidebar");
const menuToggle = document.getElementById("menuToggle");
const motionButton = document.getElementById("motionButton");

const chartLine = document.getElementById("chartLine");
const chartAreaFill = document.getElementById("chartAreaFill");


/* 4. FORMAT PRICE */

function formatPrice(price) {
    return Number(price).toLocaleString("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}


/* 5. API REQUEST HANDLER */

async function apiRequest(url, options = {}) {
    const response = await fetch(`${API_BASE}${url}`, options);

    const result = await response.json();

    if (!response.ok || !result.success) {
        throw new Error(result.message || "API request failed");
    }

    return result;
}


/* 6. LOAD STOCKS FROM BACKEND */

async function loadStocks() {
    const result = await apiRequest("/stocks");

    stocks = result.data.map(stock => ({
        ...stock,
        ...stockDetails[stock.symbol]
    }));
}


/* 7. LOAD WATCHLIST FROM BACKEND */

async function loadWatchlist() {
    const result = await apiRequest("/watchlist");

    watchlist = result.data.map(stock => ({
        ...stock,
        ...stockDetails[stock.symbol]
    }));
}


/* 8. CREATE ELEMENTS SAFELY */

function createElement(tag, className, text) {
    const element = document.createElement(tag);

    if (className) {
        element.className = className;
    }

    if (text !== undefined) {
        element.textContent = text;
    }

    return element;
}


/* 9. SEARCH STOCKS */

function getFilteredStocks() {
    const query = stockSearch.value.toLowerCase().trim();

    return stocks.filter(stock =>
        stock.name.toLowerCase().includes(query) ||
        stock.symbol.toLowerCase().includes(query) ||
        stock.exchange.toLowerCase().includes(query) ||
        stock.sector.toLowerCase().includes(query)
    );
}


/* 10. DISPLAY STOCK TABLE */

function displayStocks() {
    const filteredStocks = getFilteredStocks();

    stockTableBody.replaceChildren();

    emptyMessage.style.display =
        filteredStocks.length === 0 ? "block" : "none";

    filteredStocks.forEach(stock => {
        const row = document.createElement("tr");

        const companyCell = document.createElement("td");

        const companyName = createElement(
            "span",
            "company-name",
            stock.name
        );

        const companySector = createElement(
            "span",
            "company-sector",
            stock.sector
        );

        companyCell.append(companyName, companySector);

        const symbolCell = createElement(
            "td",
            "stock-symbol",
            stock.symbol
        );

        const exchangeCell = createElement(
            "td",
            "",
            stock.exchange
        );

        const priceCell = createElement(
            "td",
            "",
            `₹${formatPrice(stock.price)}`
        );

        const changeSign = stock.change >= 0 ? "+" : "";

        const changeCell = createElement(
            "td",
            stock.change >= 0 ? "positive" : "negative",
            `${changeSign}${stock.change.toFixed(2)}%`
        );

        const actionCell = document.createElement("td");

        const addButton = createElement("button", "add-button");

        const alreadyAdded = watchlist.some(
            item => item.id === stock.id
        );

        addButton.type = "button";
        addButton.dataset.id = stock.id;

        addButton.textContent = alreadyAdded
            ? "Added ✓"
            : "+ Watch";

        addButton.disabled = alreadyAdded;

        actionCell.appendChild(addButton);

        row.append(
            companyCell,
            symbolCell,
            exchangeCell,
            priceCell,
            changeCell,
            actionCell
        );

        stockTableBody.appendChild(row);
    });
}


/* 11. SEARCH EVENT */

stockSearch.addEventListener("input", displayStocks);


/* 12. ADD STOCK THROUGH POST API */

stockTableBody.addEventListener("click", async event => {
    const button = event.target.closest(".add-button");

    if (!button || button.disabled) return;

    button.disabled = true;

    try {
        await apiRequest("/watchlist", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                stockId: Number(button.dataset.id)
            })
        });

        await loadWatchlist();

        displayStocks();
        displayWatchlist();

    } catch (error) {
        alert(error.message);
        button.disabled = false;
    }
});


/* 13. DISPLAY WATCHLIST */

function displayWatchlist() {
    watchlistGrid.replaceChildren();

    watchCount.textContent = `${watchlist.length} stocks`;

    if (watchlist.length === 0) {
        const emptyCard = createElement(
            "div",
            "watch-empty",
            "Your watchlist is empty. Add a company from Explore Stocks."
        );

        watchlistGrid.appendChild(emptyCard);
        return;
    }

    watchlist.forEach(stock => {
        const card = createElement("article", "watch-card");

        const name = createElement("h3", "", stock.name);

        const details = createElement(
            "p",
            "",
            `${stock.symbol} · ${stock.exchange}`
        );

        const price = createElement(
            "div",
            "watch-price",
            `₹${formatPrice(stock.price)}`
        );

        const sign = stock.change >= 0 ? "+" : "";

        const change = createElement(
            "p",
            stock.change >= 0 ? "positive" : "negative",
            `${sign}${stock.change.toFixed(2)}%`
        );

        const removeButton = createElement(
            "button",
            "remove-button",
            "Remove"
        );

        removeButton.type = "button";
        removeButton.dataset.id = stock.id;

        card.append(
            name,
            details,
            price,
            change,
            removeButton
        );

        watchlistGrid.appendChild(card);
    });
}


/* 14. REMOVE STOCK THROUGH DELETE API */

watchlistGrid.addEventListener("click", async event => {
    const button = event.target.closest(".remove-button");

    if (!button) return;

    button.disabled = true;

    try {
        await apiRequest(`/watchlist/${button.dataset.id}`, {
            method: "DELETE"
        });

        await loadWatchlist();

        displayStocks();
        displayWatchlist();

    } catch (error) {
        alert(error.message);
        button.disabled = false;
    }
});


/* 15. CHART SAMPLE DATA */

const chartData = {
    "1D": [180, 150, 165, 110, 130, 85, 105, 60, 85, 35, 45],
    "1W": [170, 145, 155, 125, 105, 115, 75, 90, 55, 65, 35],
    "1M": [185, 165, 170, 135, 150, 110, 125, 75, 90, 45, 30],
    "1Y": [195, 180, 155, 170, 130, 140, 95, 110, 65, 75, 35]
};


/* 16. UPDATE CHART */

function updateChart(range) {
    selectedRange = range;

    const values = chartData[range];

    if (!values || !chartLine || !chartAreaFill) return;

    const points = values.map((value, index) => {
        return `${index * 70},${value}`;
    }).join(" ");

    chartLine.setAttribute("points", points);

    const fillPath =
        `M${points.replaceAll(" ", " L")} L700 230 L0 230 Z`;

    chartAreaFill.setAttribute("d", fillPath);

    document.querySelectorAll(".time-button").forEach(button => {
        const isSelected = button.dataset.range === selectedRange;

        button.classList.toggle("active", isSelected);

        button.setAttribute(
            "aria-pressed",
            String(isSelected)
        );
    });
}


/* 17. CHART FILTER EVENTS */

document.querySelectorAll(".time-button").forEach(button => {
    button.addEventListener("click", () => {
        updateChart(button.dataset.range);
    });
});


/* 18. MOBILE NAVIGATION */

function closeSidebar() {
    sidebar.classList.remove("open");

    menuToggle.setAttribute("aria-expanded", "false");

    menuToggle.setAttribute(
        "aria-label",
        "Open navigation"
    );
}

menuToggle.addEventListener("click", () => {
    const isOpen = sidebar.classList.toggle("open");

    menuToggle.setAttribute(
        "aria-expanded",
        String(isOpen)
    );

    menuToggle.setAttribute(
        "aria-label",
        isOpen ? "Close navigation" : "Open navigation"
    );
});

document.querySelectorAll(".nav-link").forEach(link => {
    link.addEventListener("click", () => {
        document.querySelectorAll(".nav-link").forEach(item => {
            item.classList.remove("active");
        });

        link.classList.add("active");

        closeSidebar();
    });
});

document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
        closeSidebar();
    }
});


/* 19. PAUSE / RESUME BACKGROUND MOTION */

motionButton.addEventListener("click", () => {
    const paused = document.body.classList.toggle("motion-paused");

    motionButton.setAttribute(
        "aria-pressed",
        String(paused)
    );

    motionButton.setAttribute(
        "aria-label",
        paused
            ? "Resume background animation"
            : "Pause background animation"
    );

    motionButton.textContent = paused ? "▶" : "◌";
});


/* 20. INITIALIZE FINORA */

async function initializeFinora() {
    try {
        await loadStocks();
        await loadWatchlist();

        displayStocks();
        displayWatchlist();

        updateChart("1D");

        console.log(
            "FINORA connected to backend successfully."
        );

    } catch (error) {
        console.error("FINORA API error:", error);

        alert(
            "Unable to connect to FINORA API. Please start the backend."
        );
    }
}

initializeFinora();
