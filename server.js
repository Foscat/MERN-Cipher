const mongoose = require("mongoose");
const dotenv = require("dotenv");

dotenv.config();

const config = require("./app/config/env");
const createApp = require("./app/createApp");

const app = createApp(config);

const connectDatabase = async () => {
  try {
    await mongoose.connect(config.mongodbUri, { serverSelectionTimeoutMS: 2500 });
    console.log("MongoDB connected.");
  } catch (error) {
    const message = "MongoDB connection failed.";

    if (config.requireDbConnection) {
      console.error(message, { message: error.message });
      throw error;
    }

    console.warn(`${message} Continuing because REQUIRE_DB_CONNECTION is not true.`);
  }
};

const startServer = async () => {
  try {
    await connectDatabase();

    app.listen(config.port, () => {
      console.log(`Enigma API listening on: http://localhost:${config.port}`);
      console.log(`Health check: http://localhost:${config.port}/api/health`);
    });
  } catch (error) {
    console.error("Failed to initialize backend services.", {
      code: error.code,
      message: error.message,
      details: error.details,
    });
    process.exit(1);
  }
};

startServer();
