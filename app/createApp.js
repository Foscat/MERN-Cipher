const path = require("path");
const express = require("express");
const mongoose = require("mongoose");
const routes = require("./routes");
const errorHandler = require("./middleware/errorHandler");
const { apiNotFound } = require("./middleware/notFound");
const requestLogger = require("./middleware/requestLogger");
const {
  createApiRateLimiter,
  createCorsMiddleware,
  createHelmetMiddleware,
  createJsonBodyParser,
  createUrlEncodedParser,
} = require("./middleware/security");

function createApp(config) {
  const app = express();

  // Harden query behavior so accidental query selector injection is reduced.
  mongoose.set("strictQuery", true);

  if (config.trustProxy) {
    app.set("trust proxy", 1);
  }

  app.disable("x-powered-by");

  app.use(createHelmetMiddleware());
  app.use(createCorsMiddleware());
  app.use(createJsonBodyParser());
  app.use(createUrlEncodedParser());
  app.use(requestLogger);
  app.use("/api", createApiRateLimiter());

  app.use(routes);
  app.use("/api", apiNotFound);

  if (config.isProduction) {
    const clientDistPath = path.join(__dirname, "..", "client", "dist");

    app.use(
      express.static(clientDistPath, {
        index: false,
        maxAge: "1d",
        setHeaders(res, filePath) {
          if (filePath.endsWith("index.html")) {
            res.setHeader("Cache-Control", "no-store");
          }
        },
      }),
    );

    app.get("*", (req, res) => {
      res.sendFile(path.join(clientDistPath, "index.html"));
    });
  }

  app.use(errorHandler);

  return app;
}

module.exports = createApp;
