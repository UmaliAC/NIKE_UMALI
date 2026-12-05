const mongoose = require("mongoose");

const connectDB = async () => {
    try {
        const uri = "mongodb://127.0.0.1:27017/nike_db";

        console.log("Local MongoDB URI:", uri);

        await mongoose.connect(uri);
        console.log("MongoDB Connected successfully");
    } catch (error) {
        console.error(`Error: ${error.message}`);
        process.exit(1);
    }
};

module.exports = connectDB;