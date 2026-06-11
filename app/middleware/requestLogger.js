/**
 * @file app/middleware/requestLogger.js
 * @description Minimal request telemetry that never logs message bodies or cipher output.
 */

function requestLogger(req, res, next) {
  const startedAt = process.hrtime.bigint();

  res.on("finish", () => {
    const elapsedMs = Number(process.hrtime.bigint() - startedAt) / 1_000_000;
    const contentLength = Number(req.headers["content-length"] || 0);

    console.info("API request", {
      method: req.method,
      path: req.originalUrl,
      status: res.statusCode,
      elapsedMs: Math.round(elapsedMs),
      contentLength,
    });
  });

  next();
}

module.exports = requestLogger;
