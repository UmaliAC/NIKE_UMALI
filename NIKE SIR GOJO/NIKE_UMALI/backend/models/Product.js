const mongoose = require("mongoose");

const productSchema = new mongoose.Schema({
    name: { type: String, required: true },
    description: { type: String, default: "" },
    price: { type: Number, required: true },
    originalPrice: { type: Number },
    category: { type: String, required: true },
    image: { type: String, required: true },
    stock: { type: Number, default: 20 },
    isAvailable: { type: Boolean, default: true },
    badge: { type: String, default: "" },
    badgeType: { type: String, default: "" },
    rating: { type: Number, default: 5 },
    reviews: { type: Number, default: 0 },
    tags: [{ type: String }]
}, { timestamps: true });

module.exports = mongoose.model("Product", productSchema);