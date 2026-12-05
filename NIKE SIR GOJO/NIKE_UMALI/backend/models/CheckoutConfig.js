const mongoose = require("mongoose");

const checkoutConfigSchema = new mongoose.Schema({
    shippingFee: { type: Number, default: 150 },
    freeShippingThreshold: { type: Number, default: 5000 },
    taxRate: { type: Number, default: 0.12 },
    currency: { type: String, default: "PHP" },
    paymentMethods: [{ type: String }]
}, { timestamps: true });

module.exports = mongoose.model("CheckoutConfig", checkoutConfigSchema);