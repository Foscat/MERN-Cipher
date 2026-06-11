/**
 * @file app/config/env.js
 * @description Centralized environment parsing and validation for the Enigma API.
 */

const DEFAULT_DEV_ORIGINS = [
  "http://localhost:3000",
  "http://127.0.0.1:3000",
  "http://localhost:5173",
  "http://127.0.0.1:5173",
];

function parseBoolean(value, fallback = false) {
  if (value === undefined || value === null || value === "") {
    return fallback;
  }

  return String(value).trim().toLowerCase() === "true";
}

function parseInteger(value, fallback) {
  const parsed = Number.parseInt(value, 10);
  return Number.isInteger(parsed) ? parsed : fallback;
}

function parseCsv(value) {
  if (!value) {
    return [];
  }

  return String(value)
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function loadEnv() {
  const nodeEnv = process.env.NODE_ENV || "development";
  const isProduction = nodeEnv === "production";
  const corsOrigins = parseCsv(process.env.CORS_ORIGIN || process.env.CORS_ORIGINS);
  const allowedOrigins = corsOrigins.length > 0 ? corsOrigins : DEFAULT_DEV_ORIGINS;

  const config = {
    nodeEnv,
    isProduction,
    port: parseInteger(process.env.PORT, 3001),
    mongodbUri: process.env.MONGODB_URI || "mongodb://localhost/enigma_overhaul",
    requireDbConnection: parseBoolean(process.env.REQUIRE_DB_CONNECTION, isProduction),
    trustProxy: parseBoolean(process.env.TRUST_PROXY, isProduction),
    allowedOrigins,
    jsonBodyLimit: process.env.JSON_BODY_LIMIT || "64kb",
    urlEncodedBodyLimit: process.env.URL_ENCODED_BODY_LIMIT || "64kb",
    apiRateLimitWindowMs: parseInteger(process.env.API_RATE_LIMIT_WINDOW_MS, 15 * 60 * 1000),
    apiRateLimitMax: parseInteger(process.env.API_RATE_LIMIT_MAX, 120),
    cipherRateLimitWindowMs: parseInteger(process.env.CIPHER_RATE_LIMIT_WINDOW_MS, 15 * 60 * 1000),
    cipherRateLimitMax: parseInteger(process.env.CIPHER_RATE_LIMIT_MAX, 60),
  };

  const validationErrors = [];

  if (config.isProduction && !process.env.MONGODB_URI) {
    validationErrors.push("MONGODB_URI is required in production.");
  }

  if (config.isProduction && corsOrigins.length === 0) {
    validationErrors.push("CORS_ORIGIN must be set in production as a comma-separated allowlist.");
  }

  if (config.apiRateLimitMax < 1 || config.cipherRateLimitMax < 1) {
    validationErrors.push("Rate limit maximums must be positive integers.");
  }

  if (validationErrors.length > 0) {
    const error = new Error(`Invalid server configuration: ${validationErrors.join(" ")}`);
    error.code = "INVALID_SERVER_CONFIG";
    error.details = validationErrors;
    throw error;
  }

  return config;
}

module.exports = loadEnv();
