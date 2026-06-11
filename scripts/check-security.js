const API_BASE_URL = process.env.API_BASE_URL || "http://localhost:3001/api";
const ROOT_BASE_URL = API_BASE_URL.replace(/\/api\/?$/, "");

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

async function main() {
  const health = await fetch(`${API_BASE_URL}/health`);

  assert(health.ok, "Health endpoint should be reachable.");
  assert(!health.headers.has("x-powered-by"), "Express x-powered-by header should be disabled.");
  assert(health.headers.has("x-content-type-options"), "Helmet should set x-content-type-options.");
  assert(health.headers.has("ratelimit"), "API rate limit header should be present.");

  const missing = await fetch(`${API_BASE_URL}/not-a-real-route`);
  const missingPayload = await missing.json();

  assert(missing.status === 404, "Unknown API routes should return HTTP 404.");
  assert(missingPayload.error.code === "API_ROUTE_NOT_FOUND", "Unknown API routes should return API_ROUTE_NOT_FOUND.");

  const invalidJson = await fetch(`${API_BASE_URL}/cipher/transform`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: "{not valid json",
  });
  const invalidJsonPayload = await invalidJson.json();

  assert(invalidJson.status === 400, "Invalid JSON should return HTTP 400.");
  assert(invalidJsonPayload.error.code === "INVALID_JSON", "Invalid JSON should return INVALID_JSON.");

  const disallowedCors = await fetch(`${API_BASE_URL}/health`, {
    headers: { Origin: "https://malicious.example" },
  });
  const disallowedPayload = await disallowedCors.json();

  assert(disallowedCors.status === 403, "Disallowed CORS origin should return HTTP 403.");
  assert(disallowedPayload.error.code === "CORS_ORIGIN_DENIED", "Disallowed CORS origin should return CORS_ORIGIN_DENIED.");

  const root = await fetch(ROOT_BASE_URL);
  assert(root.status !== 500, "Root route should not crash the server.");

  console.log("Security check passed.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
