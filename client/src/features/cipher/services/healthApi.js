const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "/api";

export async function getApiHealth() {
  const response = await fetch(`${API_BASE_URL}/health`);

  if (!response.ok) {
    throw new Error(`Health request failed with status ${response.status}`);
  }

  return response.json();
}
