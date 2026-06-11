const API_BASE_URL = process.env.API_BASE_URL || "http://localhost:3001/api";

async function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

async function postTransform(body) {
  const response = await fetch(`${API_BASE_URL}/cipher/transform`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  return { response, payload: await response.json() };
}

async function main() {
  const text = "The future belongs to those who encrypt it.";

  const encrypted = await postTransform({
    mode: "encrypt",
    text,
    alphabetId: "enigma-legacy",
    shift: 7,
  });

  await assert(encrypted.response.ok, "Encrypt request should succeed.");
  await assert(encrypted.payload.data.result !== text, "Encrypted output should differ from input.");

  const decrypted = await postTransform({
    mode: "decrypt",
    text: encrypted.payload.data.result,
    alphabetId: "enigma-legacy",
  });

  await assert(decrypted.response.ok, "Decrypt request should succeed.");
  await assert(decrypted.payload.data.result === text, "Decrypt output should round-trip.");

  const invalid = await postTransform({
    mode: "decrypt",
    text: "not tagged",
    alphabetId: "enigma-legacy",
  });

  await assert(invalid.response.status === 422, "Invalid decrypt should return HTTP 422.");
  await assert(invalid.payload.error.code === "ENIGMA_TAG_REQUIRED", "Invalid decrypt should use ENIGMA_TAG_REQUIRED.");

  console.log("Cipher API check passed.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
