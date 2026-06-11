const { validateTransformPayload } = require("./cipher.validators");

function expectCipherError(fn, expected) {
  try {
    fn();
    throw new Error("Expected function to throw");
  } catch (error) {
    expect(error.code).toBe(expected.code);
    expect(error.status).toBe(expected.status);
  }
}

describe("cipher.validators", () => {
  it("normalizes a valid payload", () => {
    const payload = validateTransformPayload({
      mode: " ENCRYPT ",
      text: "Hello",
      shift: "8",
      alphabetId: "enigma-legacy",
    });

    expect(payload).toEqual({
      mode: "encrypt",
      text: "Hello",
      shift: 8,
      alphabetId: "enigma-legacy",
    });
  });

  it("defaults mode and alphabet when omitted", () => {
    const payload = validateTransformPayload({ text: "Hello" });

    expect(payload.mode).toBe("auto");
    expect(payload.alphabetId).toBe("enigma-legacy");
    expect(payload.shift).toBeNull();
  });

  it("normalizes newline variants to LF", () => {
    const payload = validateTransformPayload({
      text: "line1\r\nline2\rline3\u2028line4\u2029line5\u0085line6",
    });

    expect(payload.text).toBe("line1\nline2\nline3\nline4\nline5\nline6");
  });

  it("throws when mode is unsupported", () => {
    expectCipherError(() => validateTransformPayload({ mode: "zip", text: "Hi" }), {
      code: "UNSUPPORTED_MODE",
      status: 400,
    });
  });

  it("throws when text is not a string", () => {
    expectCipherError(() => validateTransformPayload({ mode: "encrypt", text: 42 }), {
      code: "INVALID_TEXT",
      status: 400,
    });
  });

  it("throws when text is too long", () => {
    const longText = "x".repeat(1001);
    expectCipherError(() => validateTransformPayload({ text: longText }), {
      code: "TEXT_TOO_LONG",
      status: 413,
    });
  });

  it("counts Unicode code points for length validation", () => {
    const emoji = "\u{1f512}";
    const valid = validateTransformPayload({ text: emoji.repeat(1000) });
    expect(Array.from(valid.text)).toHaveLength(1000);

    expectCipherError(() => validateTransformPayload({ text: emoji.repeat(1001) }), {
      code: "TEXT_TOO_LONG",
      status: 413,
    });
  });

  it("throws when shift is not an integer", () => {
    expectCipherError(() => validateTransformPayload({ text: "Hi", shift: "abc" }), {
      code: "INVALID_SHIFT",
      status: 400,
    });
  });

  it("throws when shift is out of range", () => {
    expectCipherError(() => validateTransformPayload({ text: "Hi", shift: 0 }), {
      code: "SHIFT_OUT_OF_RANGE",
      status: 400,
    });
  });

  it("throws when alphabet is unsupported", () => {
    expectCipherError(() => validateTransformPayload({ text: "Hi", alphabetId: "unknown" }), {
      code: "UNSUPPORTED_ALPHABET",
      status: 400,
    });
  });
});
