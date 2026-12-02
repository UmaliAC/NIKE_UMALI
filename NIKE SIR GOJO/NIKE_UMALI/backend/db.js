const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");

const connectDB = async () => {
    try {
        const mongo = await MongoMemoryServer.create();
        const uri = mongo.getUri();

        console.log("Local MongoDB URI:", uri);

        await mongoose.connect(uri);
        console.log("MongoDB Connected successfully");
    } catch (error) {
        console.error(`Error: ${error.message}`);
        process.exit(1);
    }
};

module.exports = connectDB;