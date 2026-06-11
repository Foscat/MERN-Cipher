/**
 * @file app/middleware/security.js
 * @description Security middleware for headers, CORS, body parsing, and rate limits.
 */

const cors = require("cors");
const express = require("express");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const config = require("../config/env");

function createCorsMiddleware() {
  return cors({
    origin(origin, callback) {
      // Same-origin requests, server-side checks, curl, and health probes usually omit Origin.
      if (!origin) {
        return callback(null, true);
      }

      if (config.allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      const error = new Error("Origin is not allowed by CORS.");
      error.status = 403;
      error.code = "CORS_ORIGIN_DENIED";
      return callback(error);
    },
    credentials: false,
    methods: ["GET", "POST", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
    maxAge: 600,
  });
}

function createHelmetMiddleware() {
  return helmet({
    crossOriginEmbedderPolicy: false,
    contentSecurityPolicy: config.isProduction
      ? {
          useDefaults: true,
          directives: {
            defaultSrc: ["'self'"],
            baseUri: ["'self'"],
            objectSrc: ["'none'"],
            scriptSrc: ["'self'"],
            styleSrc: ["'self'", "'unsafe-inline'"],
            imgSrc: ["'self'", "data:", "blob:"],
            fontSrc: ["'self'", "data:"],
            connectSrc: ["'self'"],
            frameAncestors: ["'none'"],
            upgradeInsecureRequests: [],
          },
        }
      : false,
  });
}

function createJsonBodyParser() {
  return express.json({ limit: config.jsonBodyLimit, strict: true });
}

function createUrlEncodedParser() {
  return express.urlencoded({
    extended: true,
    limit: config.urlEncodedBodyLimit,
    parameterLimit: 50,
  });
}

function createApiRateLimiter() {
  return rateLimit({
    windowMs: config.apiRateLimitWindowMs,
    limit: config.apiRateLimitMax,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
      success: false,
      error: {
        code: "RATE_LIMITED",
        message: "Too many API requests. Try again shortly.",
      },
    },
  });
}

function createCipherRateLimiter() {
  return rateLimit({
    windowMs: config.cipherRateLimitWindowMs,
    limit: config.cipherRateLimitMax,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    skip: (req) => req.method === "GET",
    message: {
      success: false,
      error: {
        code: "CIPHER_RATE_LIMITED",
        message: "Too many cipher transform requests. Try again shortly.",
      },
    },
  });
}

module.exports = {
  createApiRateLimiter,
  createCipherRateLimiter,
  createCorsMiddleware,
  createHelmetMiddleware,
  createJsonBodyParser,
  createUrlEncodedParser,
};
