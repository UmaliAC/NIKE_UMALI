const mongoose = require("mongoose");

const CartSchema = new mongoose.Schema({
    userEmail: { type: String, required: true },
    productName: { type: String, required: true },
    size: { type: String, required: true },
    price: { type: Number, required: true },
    quantity: { type: Number, required: true, default: 1 },
    totalPrice: { type: Number, required: true },
    image: { type: String, default: "" }
}, { timestamps: true });

module.exports = mongoose.model("Cart", CartSchema);