const express = require("express");
const cors = require("cors");
const path = require("path");
const connectDB = require("./db");
const authRoutes = require("./routes/authRoutes");
const orderRoutes = require("./routes/orderRoutes");
const cartRoutes = require("./routes/cartRoutes");

const User = require("./models/User");
const Order = require("./models/Order");
const Product = require("./models/product");
const Cart = require("./models/Cart");
const AuditLog = require("./models/AuditLog");
const CheckoutConfig = require("./models/CheckoutConfig");

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// 1. Serve login.html ONLY at the exact root path '/'
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "../login.html"));
});

// 2. Static files come after so index.html, CSS, and JS load properly when requested
app.use(express.static(path.join(__dirname, "../")));

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/cart", cartRoutes);

// Connect to MongoDB & initialize all 6 collections locally
connectDB().then(async () => {
    try {
        await Promise.all([
            User.createCollection(),
            Order.createCollection(),
            Product.createCollection(),
            Cart.createCollection(),
            AuditLog.createCollection(),
            CheckoutConfig.createCollection()
        ]);

        // Seed CheckoutConfig if empty
        const configCount = await CheckoutConfig.countDocuments();
        if (configCount === 0) {
            await CheckoutConfig.create({
                shippingFee: 150,
                freeShippingThreshold: 5000,
                taxRate: 0.12,
                currency: "PHP",
                paymentMethods: ["Cash on Delivery", "GCash", "Credit/Debit Card"]
            });
        }

        // Seed Products if empty
        const productCount = await Product.countDocuments();
        if (productCount === 0) {
            await Product.insertMany([
                {
                    name: "Nike Air Force 1 '07",
                    description: "Classic crisp leather low-top sneaker.",
                    price: 5495,
                    category: "Lifestyle",
                    image: "af107.jpg",
                    stock: 25,
                    isAvailable: true,
                    badge: "BESTSELLER",
                    rating: 5,
                    reviews: 42
                },
                {
                    name: "Nike Air Jordan 1 High",
                    description: "Iconic high-top basketball heritage silhouette.",
                    price: 9895,
                    category: "Basketball",
                    image: "aj1.jpg",
                    stock: 15,
                    isAvailable: true,
                    badge: "NEW",
                    rating: 5,
                    reviews: 31
                },
                {
                    name: "Nike Air Jordan 1 Mid",
                    description: "Everyday court-inspired mid-top comfort.",
                    price: 7095,
                    category: "Basketball",
                    image: "aj1mid.jpg",
                    stock: 20,
                    isAvailable: true,
                    rating: 4.8,
                    reviews: 19
                },
                {
                    name: "Nike Blazer Mid '77",
                    description: "Vintage basketball style with suede accents.",
                    price: 5895,
                    category: "Lifestyle",
                    image: "blazer.jpg",
                    stock: 18,
                    isAvailable: true,
                    rating: 4.7,
                    reviews: 24
                }
            ]);
        }

        // Seed Cart if empty (Updated for flat product rows)
        const cartCount = await Cart.countDocuments();
        if (cartCount === 0) {
            await Cart.create({
                userEmail: "test@nike.com",
                productName: "Nike Air Force 1 '07",
                size: "US 10",
                price: 5495,
                quantity: 1,
                totalPrice: 5495,
                image: "af107.jpg"
            });
        }

        // Seed AuditLog
        await AuditLog.create({
            action: "SERVER_STARTED",
            userEmail: "system",
            details: "NIKE local backend initialized all collections successfully."
        });

        app.listen(PORT, () => {
            console.log(`NIKE API running locally at http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error("Collection initialization error:", error);
    }
});