import { beforeEach, describe, expect, it, vi } from "vitest";
import { getCipherOptions, transformCipher } from "./cipherApi";

describe("cipherApi service", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("returns options payload when response is ok", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ success: true, data: { modes: ["auto"] } }),
    }));

    const payload = await getCipherOptions();

    expect(payload.success).toBe(true);
    expect(payload.data.modes).toContain("auto");
  });

  it("throws detailed API error payload", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
      ok: false,
      status: 422,
      json: async () => ({
        error: {
          code: "ENIGMA_TAG_REQUIRED",
          message: "Tag missing",
          details: { field: "text" },
        },
      }),
    }));

    await expect(transformCipher({ text: "abc", mode: "decrypt" })).rejects.toMatchObject({
      status: 422,
      code: "ENIGMA_TAG_REQUIRED",
      message: "Tag missing",
      details: { field: "text" },
    });
  });

  it("falls back to generic message when error body is empty", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
      ok: false,
      status: 500,
      json: async () => null,
    }));

    await expect(getCipherOptions()).rejects.toMatchObject({
      status: 500,
      code: "CIPHER_REQUEST_FAILED",
      message: "Cipher request failed with status 500",
    });
  });
});
