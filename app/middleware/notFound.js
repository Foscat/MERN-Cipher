/**
 * @file app/middleware/notFound.js
 * @description JSON 404 response for API routes.
 */

function apiNotFound(req, res) {
  res.status(404).json({
    success: false,
    error: {
      code: "API_ROUTE_NOT_FOUND",
      message: "The requested API route does not exist.",
    },
  });
}

module.exports = { apiNotFound };
