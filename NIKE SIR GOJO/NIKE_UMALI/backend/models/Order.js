const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema({
    orderNumber: { type: String, required: true, unique: true },
    customer: {
        fullName: { type: String, required: true },
        phone: { type: String, required: true },
        email: { type: String, required: true }
    },
    address: {
        street: { type: String, required: true },
        barangay: { type: String, required: true },
        city: { type: String, required: true },
        province: { type: String, required: true },
        zip: { type: String, required: true }
    },
    paymentMethod: { type: String, default: "Cash on Delivery" },
    items: [{
        name: String,
        price: Number,
        size: String,
        quantity: Number,
        image: String
    }],
    subtotal: Number,
    shippingFee: Number,
    total: Number,
    orderDate: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Order", orderSchema);