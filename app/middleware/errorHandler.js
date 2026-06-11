/**
 * @file app/middleware/errorHandler.js
 * @description Centralized JSON error responses for the Express API.
 */

function getErrorCode(error, status) {
  if (error.code) {
    return error.code;
  }

  if (error.type === "entity.too.large") {
    return "PAYLOAD_TOO_LARGE";
  }

  if (error.type === "entity.parse.failed" || error instanceof SyntaxError) {
    return "INVALID_JSON";
  }

  if (status === 404) {
    return "NOT_FOUND";
  }

  return "INTERNAL_SERVER_ERROR";
}

function getSafeMessage(error, status, isServerError) {
  if (isServerError) {
    return "An unexpected server error occurred.";
  }

  if (error.type === "entity.too.large") {
    return "Request body is too large.";
  }

  if (error.type === "entity.parse.failed" || error instanceof SyntaxError) {
    return "Request body must be valid JSON.";
  }

  return error.message;
}

function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  const status = Number.isInteger(error.status) ? error.status : 500;
  const isServerError = status >= 500;
  const code = getErrorCode(error, status);

  if (isServerError) {
    console.error("Unhandled API error:", {
      code,
      path: req.originalUrl,
      method: req.method,
      message: error.message,
      stack: process.env.NODE_ENV === "production" ? undefined : error.stack,
    });
  }

  return res.status(status).json({
    success: false,
    error: {
      code,
      message: getSafeMessage(error, status, isServerError),
      details: isServerError ? undefined : error.details || undefined,
    },
  });
}

module.exports = errorHandler;
