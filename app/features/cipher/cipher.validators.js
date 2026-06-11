/**
 * @file app/features/cipher/cipher.validators.js
 * @description Request validation for the Enigma cipher API.
 */

const {
  DEFAULT_ALPHABET_ID,
  DEFAULT_MODE,
  MAX_SHIFT,
  MAX_TEXT_LENGTH,
  MIN_SHIFT,
  SUPPORTED_MODES,
} = require("./cipher.constants");
const { getAlphabetDefinition } = require("./cipher.alphabets");
const { CipherApiError } = require("./cipher.errors");
const NEWLINE_VARIANTS_PATTERN = /\r\n|[\r\u0085\u2028\u2029]/gu;

function normalizeMode(mode) {
  return typeof mode === "string" ? mode.trim().toLowerCase() : DEFAULT_MODE;
}

function normalizeAlphabetId(alphabetId) {
  return typeof alphabetId === "string" && alphabetId.trim()
    ? alphabetId.trim()
    : DEFAULT_ALPHABET_ID;
}

function normalizeShift(shift) {
  if (shift === undefined || shift === null || shift === "") {
    return null;
  }

  const normalizedShift = Number.parseInt(shift, 10);

  if (!Number.isInteger(normalizedShift)) {
    throw new CipherApiError("Shift must be an integer.", {
      status: 400,
      code: "INVALID_SHIFT",
    });
  }

  if (normalizedShift < MIN_SHIFT || normalizedShift > MAX_SHIFT) {
    throw new CipherApiError(`Shift must be between ${MIN_SHIFT} and ${MAX_SHIFT}.`, {
      status: 400,
      code: "SHIFT_OUT_OF_RANGE",
      details: { min: MIN_SHIFT, max: MAX_SHIFT },
    });
  }

  return normalizedShift;
}

function normalizeText(text) {
  return String(text).replace(NEWLINE_VARIANTS_PATTERN, "\n");
}

function validateTransformPayload(payload = {}) {
  const mode = normalizeMode(payload.mode);

  if (!SUPPORTED_MODES.has(mode)) {
    throw new CipherApiError("Unsupported cipher mode.", {
      status: 400,
      code: "UNSUPPORTED_MODE",
      details: { supportedModes: Array.from(SUPPORTED_MODES) },
    });
  }

  if (typeof payload.text !== "string") {
    throw new CipherApiError("Text is required and must be a string.", {
      status: 400,
      code: "INVALID_TEXT",
    });
  }

  const text = normalizeText(payload.text);

  if (Array.from(text).length > MAX_TEXT_LENGTH) {
    throw new CipherApiError(`Text cannot exceed ${MAX_TEXT_LENGTH} characters.`, {
      status: 413,
      code: "TEXT_TOO_LONG",
      details: { maxLength: MAX_TEXT_LENGTH, receivedLength: Array.from(text).length },
    });
  }

  const alphabetId = normalizeAlphabetId(payload.alphabetId);

  if (!getAlphabetDefinition(alphabetId)) {
    throw new CipherApiError("Unsupported alphabet.", {
      status: 400,
      code: "UNSUPPORTED_ALPHABET",
    });
  }

  return {
    mode,
    text,
    alphabetId,
    shift: normalizeShift(payload.shift),
  };
}

module.exports = {
  validateTransformPayload,
};
