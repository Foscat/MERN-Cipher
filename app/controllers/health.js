const mongoose = require("mongoose");

const READY_STATE_LABELS = {
  0: "disconnected",
  1: "connected",
  2: "connecting",
  3: "disconnecting"
};

module.exports = {
  status(req, res) {
    const readyState = mongoose.connection.readyState;

    res.json({
      status: "ok",
      service: "enigma-api",
      environment: process.env.NODE_ENV || "development",
      timestamp: new Date().toISOString(),
      database: {
        readyState,
        status: READY_STATE_LABELS[readyState] || "unknown"
      }
    });
  }
};
