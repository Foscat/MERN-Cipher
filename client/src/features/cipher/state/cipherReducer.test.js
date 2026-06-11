import { describe, expect, it } from "vitest";
import {
  CIPHER_ACTIONS,
  MAX_MESSAGE_LENGTH,
  cipherReducer,
  initialCipherState,
} from "./cipherReducer";

describe("cipherReducer", () => {
  it("sets input and clears error", () => {
    const state = { ...initialCipherState, error: "Oops" };
    const next = cipherReducer(state, {
      type: CIPHER_ACTIONS.SET_INPUT,
      payload: "Updated input",
    });

    expect(next.input).toBe("Updated input");
    expect(next.meta.mode).toBe("encrypt");
    expect(next.error).toBeNull();
  });

  it("switches inferred mode to decrypt when input ends with an Enigma tag", () => {
    const taggedPayload = "Cipher payload [QWE][ER]\n";
    const next = cipherReducer(initialCipherState, {
      type: CIPHER_ACTIONS.SET_INPUT,
      payload: taggedPayload,
    });

    expect(next.meta.requestedMode).toBe("auto");
    expect(next.meta.mode).toBe("decrypt");
  });

  it("normalizes newline variants on input", () => {
    const next = cipherReducer(initialCipherState, {
      type: CIPHER_ACTIONS.SET_INPUT,
      payload: "line1\r\nline2\rline3\u2028line4\u2029line5\u0085line6",
    });

    expect(next.input).toBe("line1\nline2\nline3\nline4\nline5\nline6");
  });

  it("clamps input to max length", () => {
    const longText = "a".repeat(MAX_MESSAGE_LENGTH + 10);
    const next = cipherReducer(initialCipherState, {
      type: CIPHER_ACTIONS.SET_INPUT,
      payload: longText,
    });

    expect(next.input).toHaveLength(MAX_MESSAGE_LENGTH);
  });

  it("sets output and clamps output length", () => {
    const longOutput = "b".repeat(MAX_MESSAGE_LENGTH + 20);
    const next = cipherReducer(initialCipherState, {
      type: CIPHER_ACTIONS.SET_OUTPUT,
      payload: longOutput,
    });

    expect(next.output).toHaveLength(MAX_MESSAGE_LENGTH);
    expect(next.error).toBeNull();
  });

  it("handles request lifecycle transitions", () => {
    const loading = cipherReducer(initialCipherState, {
      type: CIPHER_ACTIONS.REQUEST_START,
    });
    expect(loading.isLoading).toBe(true);

    const success = cipherReducer(loading, {
      type: CIPHER_ACTIONS.REQUEST_SUCCESS,
      payload: {
        result: "Transformed",
        meta: { mode: "encrypt" },
      },
    });

    expect(success.isLoading).toBe(false);
    expect(success.output).toBe("Transformed");
    expect(success.meta).toEqual({ mode: "encrypt" });
    expect(success.transformCount).toBe(initialCipherState.transformCount + 1);

    const failed = cipherReducer(loading, {
      type: CIPHER_ACTIONS.REQUEST_ERROR,
      payload: "Failed",
    });

    expect(failed.isLoading).toBe(false);
    expect(failed.error).toBe("Failed");
  });

  it("dismisses error and resets state", () => {
    const withError = { ...initialCipherState, error: "Bad" };
    const cleared = cipherReducer(withError, {
      type: CIPHER_ACTIONS.DISMISS_ERROR,
    });

    expect(cleared.error).toBeNull();

    const reset = cipherReducer(cleared, {
      type: CIPHER_ACTIONS.RESET,
    });

    expect(reset).toEqual(initialCipherState);
  });

  it("keeps surrogate pairs intact when clamping text", () => {
    const emoji = "\u{1f512}";
    const longValue = `${emoji.repeat(MAX_MESSAGE_LENGTH)}extra`;
    const next = cipherReducer(initialCipherState, {
      type: CIPHER_ACTIONS.SET_OUTPUT,
      payload: longValue,
    });

    expect(Array.from(next.output)).toHaveLength(MAX_MESSAGE_LENGTH);
    expect(next.output.endsWith(emoji)).toBe(true);
  });

  it("keeps prior output/meta when request success payload is missing", () => {
    const state = {
      ...initialCipherState,
      output: "existing output",
      meta: { status: "Existing" },
      isLoading: true,
    };

    const next = cipherReducer(state, {
      type: CIPHER_ACTIONS.REQUEST_SUCCESS,
      payload: undefined,
    });

    expect(next.output).toBe("existing output");
    expect(next.meta).toEqual({ status: "Existing" });
    expect(next.isLoading).toBe(false);
  });

  it("uses default request error message when payload is empty", () => {
    const next = cipherReducer(initialCipherState, {
      type: CIPHER_ACTIONS.REQUEST_ERROR,
      payload: "",
    });

    expect(next.error).toBe("Something went wrong.");
  });

  it("returns current state on unknown action", () => {
    const same = cipherReducer(initialCipherState, { type: "NOOP" });

    expect(same).toBe(initialCipherState);
  });
});
