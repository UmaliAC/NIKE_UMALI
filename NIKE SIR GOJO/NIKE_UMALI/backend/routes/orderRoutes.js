const express = require("express");
const router = express.Router();
const Order = require("../models/Order");

// POST: Save new order to MongoDB
router.post("/", async (req, res) => {
    try {
        const newOrder = new Order(req.body);
        await newOrder.save();
        res.status(201).json({ success: true, message: "Order placed and saved to database successfully!" });
    } catch (err) {
        console.error("Error saving order:", err);
        res.status(500).json({ success: false, error: err.message });
    }
});

module.exports = router;