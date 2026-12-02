const express = require("express");
const cors = require("cors");
const path = require("path");
const connectDB = require("./db");
const authRoutes = require("./routes/authRoutes");
const orderRoutes = require("./routes/orderRoutes");

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(json = express.json()); // or express.json()
app.use(express.json());

// 1. Serve login.html ONLY at the exact root path '/'
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "../login.html"));
});

// 2. Static files come after so index.html, CSS, and JS load properly when requested
app.use(express.static(path.join(__dirname, "../")));

// Connect to MongoDB
connectDB();

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/orders", orderRoutes);

app.listen(PORT, () => {
    console.log(`NIKE API running at http://localhost:${PORT}`);
});