const {
  decryptText,
  encryptText,
  getCipherOptions,
  hashToDigit,
  transformCipher,
} = require("./cipher.service");
const { buildEncryptionTag } = require("./cipher.tags");

const RUSSIAN_GREETING = "\u041f\u0440\u0438\u0432\u0435\u0442";
const SPECIAL_SYMBOLS = "!@#$%^&*()_+-=[]{}|;:'\",.<>/?~`";

function expectCipherError(fn, expected) {
  try {
    fn();
    throw new Error("Expected function to throw");
  } catch (error) {
    expect(error.code).toBe(expected.code);
    expect(error.status).toBe(expected.status);
  }
}

describe("cipher.service", () => {
  it("encrypts and decrypts text as a round-trip", () => {
    const text = `Hello ${RUSSIAN_GREETING}`;
    const encrypted = encryptText({
      text,
      shift: 9,
      alphabetId: "enigma-legacy",
    });

    expect(encrypted.meta.mode).toBe("encrypt");
    expect(encrypted.meta.shift).toBe(9);
    expect(encrypted.result).not.toBe(text);

    const decrypted = decryptText({
      text: encrypted.result,
      alphabetId: "enigma-legacy",
    });

    expect(decrypted.result).toBe(text);
    expect(decrypted.meta.mode).toBe("decrypt");
  });

  it("round-trips Cyrillic, special symbols, and non-BMP characters", () => {
    const input = `${RUSSIAN_GREETING} ${SPECIAL_SYMBOLS} \u{1f512}\u{1f680}`;
    const encrypted = encryptText({
      text: input,
      shift: 33,
      alphabetId: "enigma-legacy",
    });

    expect(encrypted.result.startsWith(input)).toBe(false);

    const decrypted = decryptText({
      text: encrypted.result,
      alphabetId: "enigma-legacy",
    });

    expect(decrypted.result).toBe(input);
  });

  it("auto mode encrypts plain text and decrypts tagged text", () => {
    const encrypted = transformCipher({
      mode: "auto",
      text: "Auto mode",
      shift: 7,
      alphabetId: "enigma-legacy",
    });

    expect(encrypted.meta.mode).toBe("encrypt");

    const decrypted = transformCipher({
      mode: "auto",
      text: encrypted.result,
      alphabetId: "enigma-legacy",
    });

    expect(decrypted.meta.mode).toBe("decrypt");
    expect(decrypted.result).toBe("Auto mode");
  });

  it("throws for unsupported alphabet", () => {
    expectCipherError(() => encryptText({ text: "x", alphabetId: "missing" }), {
      code: "UNSUPPORTED_ALPHABET",
      status: 400,
    });
  });

  it("throws when decrypt tag is missing", () => {
    expectCipherError(() => decryptText({ text: "plain text" }), {
      code: "ENIGMA_TAG_REQUIRED",
      status: 422,
    });
  });

  it("rejects double encryption", () => {
    const encrypted = encryptText({ text: "one", shift: 5 });

    expectCipherError(() => encryptText({ text: encrypted.result, shift: 5 }), {
      code: "TEXT_ALREADY_ENCRYPTED",
      status: 409,
    });
  });

  it("returns public cipher options", () => {
    const options = getCipherOptions();

    expect(options.apiVersion).toBe("ENIGMA_API_V1");
    expect(options.modes).toEqual(["encrypt", "decrypt", "auto"]);
    expect(options.alphabets.length).toBeGreaterThan(0);
    expect(options.shift.max).toBe(999);
  });

  it("hashToDigit supports valid and invalid ranges", () => {
    expect(hashToDigit(5)).toBeGreaterThanOrEqual(1);
    expect(hashToDigit(999)).toBeLessThanOrEqual(9);
    expect(hashToDigit(4)).toBeNull();
    expect(hashToDigit(1000)).toBeNull();
  });

  it("rejects unsupported mode in transformCipher", () => {
    expectCipherError(() => transformCipher({ mode: "zip", text: "x" }), {
      code: "UNSUPPORTED_MODE",
      status: 400,
    });
  });

  it("rejects decrypt tags with unsupported Enigma version", () => {
    const fakeTag = buildEncryptionTag({ magicNumber: 7, version: 42 });

    expectCipherError(() => decryptText({ text: `hello${fakeTag}` }), {
      code: "UNSUPPORTED_ENIGMA_VERSION",
      status: 422,
    });
  });
});
