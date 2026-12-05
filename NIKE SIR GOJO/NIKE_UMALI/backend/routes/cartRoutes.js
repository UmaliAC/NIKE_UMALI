const express = require("express");
const router = express.Router();
const Cart = require("../models/Cart");

// 1. Add single item (from index.html)
router.post("/add", async (req, res) => {
    try {
        const { userEmail, item } = req.body;
        const email = userEmail || "test@nike.com";
        const productName = item.name || item.productName;
        const size = item.size || "US 9";
        const price = Number(item.price) || 0;
        const qty = Number(item.quantity) || 1;

        let existing = await Cart.findOne({
            userEmail: email,
            productName: productName,
            size: size
        });

        if (existing) {
            existing.quantity += qty;
            existing.totalPrice = existing.price * existing.quantity;
            await existing.save();
        } else {
            await Cart.create({
                userEmail: email,
                productName: productName,
                size: size,
                price: price,
                quantity: qty,
                totalPrice: price * qty,
                image: item.image || ""
            });
        }

        const updatedCart = await Cart.find({ userEmail: email });
        res.json({ success: true, cart: updatedCart });
    } catch (err) {
        console.error("Cart add error:", err.message);
        res.status(500).json({ error: err.message });
    }
});

// 2. Full Cart Sync (for cart.html quantity updates, item removal, or clearing cart)
router.post("/sync", async (req, res) => {
    try {
        const { userEmail, items } = req.body;
        const email = userEmail || "test@nike.com";

        await Cart.deleteMany({ userEmail: email });

        if (Array.isArray(items) && items.length > 0) {
            const docs = items.map(item => {
                const price = Number(item.price) || 0;
                const qty = Number(item.quantity) || 1;
                return {
                    userEmail: email,
                    productName: item.name || item.productName,
                    size: item.size || "US 9",
                    price: price,
                    quantity: qty,
                    totalPrice: price * qty,
                    image: item.image || ""
                };
            });
            await Cart.insertMany(docs);
        }

        res.json({ success: true });
    } catch (err) {
        console.error("Cart sync error:", err.message);
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;