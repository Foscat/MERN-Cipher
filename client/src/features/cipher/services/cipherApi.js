const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "/api";

async function readJsonResponse(response) {
  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    const message = payload?.error?.message || `Cipher request failed with status ${response.status}`;
    const error = new Error(message);
    error.status = response.status;
    error.code = payload?.error?.code || "CIPHER_REQUEST_FAILED";
    error.details = payload?.error?.details || null;
    throw error;
  }

  return payload;
}

export async function getCipherOptions() {
  const response = await fetch(`${API_BASE_URL}/cipher/options`);
  return readJsonResponse(response);
}

export async function transformCipher(payload) {
  const response = await fetch(`${API_BASE_URL}/cipher/transform`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  return readJsonResponse(response);
}
