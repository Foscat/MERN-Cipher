import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach } from "vitest";
import useCipherTransform from "./useCipherTransform";
import { CIPHER_ACTIONS } from "../state/cipherReducer";

vi.mock("../services/cipherApi", () => ({
  transformCipher: vi.fn(),
}));

const { transformCipher } = await import("../services/cipherApi");

describe("useCipherTransform", () => {
  const dispatch = vi.fn();

  beforeEach(() => {
    dispatch.mockReset();
    transformCipher.mockReset();
  });

  it("dispatches validation error for truly empty input", async () => {
    const state = { input: "" };
    const { result } = renderHook(() => useCipherTransform({ state, dispatch }));

    await result.current.runTransform();

    expect(transformCipher).not.toHaveBeenCalled();
    expect(dispatch).toHaveBeenCalledWith({
      type: CIPHER_ACTIONS.REQUEST_ERROR,
      payload: "Enter a message before running the cipher.",
    });
  });

  it("accepts space-only input", async () => {
    transformCipher.mockResolvedValue({
      data: {
        result: "ok",
        inputLength: 3,
        outputLength: 3,
        meta: { mode: "encrypt", shift: 7 },
      },
    });

    const state = { input: "   " };
    const { result } = renderHook(() => useCipherTransform({ state, dispatch }));

    await result.current.runTransform();

    expect(transformCipher).toHaveBeenCalledWith({
      mode: "auto",
      text: "   ",
      alphabetId: "enigma-legacy",
    });
  });

  it("dispatches success path when API resolves", async () => {
    transformCipher.mockResolvedValue({
      data: {
        result: "ciphered",
        inputLength: 4,
        outputLength: 8,
        meta: { mode: "encrypt", shift: 7 },
      },
    });

    const state = { input: "text  " };
    const { result } = renderHook(() => useCipherTransform({ state, dispatch }));

    await result.current.runTransform();

    expect(transformCipher).toHaveBeenCalledWith({
      mode: "auto",
      text: "text  ",
      alphabetId: "enigma-legacy",
    });
    expect(dispatch).toHaveBeenNthCalledWith(1, { type: CIPHER_ACTIONS.REQUEST_START });
    expect(dispatch).toHaveBeenNthCalledWith(2, {
      type: CIPHER_ACTIONS.REQUEST_SUCCESS,
      payload: {
        result: "ciphered",
        meta: {
          mode: "encrypt",
          shift: 7,
          requestedMode: "auto",
          inputLength: 4,
          outputLength: 8,
        },
      },
    });
  });

  it("dispatches API error fallback", async () => {
    transformCipher.mockRejectedValue(new Error("Network down"));

    const state = { input: "text" };
    const { result } = renderHook(() => useCipherTransform({ state, dispatch }));

    await result.current.runTransform();

    expect(dispatch).toHaveBeenNthCalledWith(1, { type: CIPHER_ACTIONS.REQUEST_START });
    expect(dispatch).toHaveBeenNthCalledWith(2, {
      type: CIPHER_ACTIONS.REQUEST_ERROR,
      payload: "Network down",
    });
  });

  it("accepts newline-only input for transform requests", async () => {
    transformCipher.mockResolvedValue({
      data: {
        result: "ok",
        inputLength: 1,
        outputLength: 1,
        meta: { mode: "encrypt", shift: 7 },
      },
    });

    const state = { input: "\n" };
    const { result } = renderHook(() => useCipherTransform({ state, dispatch }));

    await result.current.runTransform();

    expect(transformCipher).toHaveBeenCalledWith({
      mode: "auto",
      text: "\n",
      alphabetId: "enigma-legacy",
    });
  });

  it("normalizes CRLF input to LF before sending", async () => {
    transformCipher.mockResolvedValue({
      data: {
        result: "ok",
        inputLength: 5,
        outputLength: 5,
        meta: { mode: "encrypt", shift: 7 },
      },
    });

    const state = { input: "a\r\nb\rc" };
    const { result } = renderHook(() => useCipherTransform({ state, dispatch }));

    await result.current.runTransform();

    expect(transformCipher).toHaveBeenCalledWith({
      mode: "auto",
      text: "a\nb\nc",
      alphabetId: "enigma-legacy",
    });
  });
});
