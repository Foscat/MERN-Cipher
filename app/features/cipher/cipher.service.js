/**
 * @file app/features/cipher/cipher.service.js
 * @description Server-owned Enigma cipher transform logic.
 */

const crypto = require("node:crypto");
const {
  CIPHER_API_VERSION,
  DEFAULT_ALPHABET_ID,
  DEFAULT_RANDOM_MIN_SHIFT,
  MAX_SHIFT,
} = require("./cipher.constants");
const { getAlphabetDefinition, getPublicAlphabetOptions } = require("./cipher.alphabets");
const { CipherApiError } = require("./cipher.errors");
const { buildEncryptionTag, hasEncryptionTag, parseEncryptionTag } = require("./cipher.tags");

const RUSSIAN_UPPER = "\u0410\u0411\u0412\u0413\u0414\u0415\u0401\u0416\u0417\u0418\u0419\u041A\u041B\u041C\u041D\u041E\u041F\u0420\u0421\u0422\u0423\u0424\u0425\u0426\u0427\u0428\u0429\u042A\u042B\u042C\u042D\u042E\u042F";
const RUSSIAN_LOWER = RUSSIAN_UPPER.toLowerCase();
const SURROGATE_START = 0xd800;
const SURROGATE_END = 0xdfff;
const UNICODE_MAX_CODE_POINT = 0x10ffff;
const UNICODE_SURROGATE_COUNT = SURROGATE_END - SURROGATE_START + 1;
const UNICODE_SCALAR_COUNT = UNICODE_MAX_CODE_POINT + 1 - UNICODE_SURROGATE_COUNT;

function normalizeModulo(value, divisor) {
  const remainder = value % divisor;
  return remainder < 0 ? remainder + divisor : remainder;
}

function resolveEffectiveShift(shift, alphabetLength) {
  if (!Number.isInteger(shift) || alphabetLength <= 0) {
    return 0;
  }

  const normalized = normalizeModulo(shift, alphabetLength);

  if (normalized !== 0) {
    return normalized;
  }

  return shift > 0 ? 1 : -1;
}

function hashToDigit(code) {
  const str = String(code).padStart(3, "0");
  const num = Number.parseInt(str, 10);

  if (num < 5 || num > 999) {
    return null;
  }

  let hash = 0;

  for (let index = 0; index < str.length; index += 1) {
    hash = (hash * 31 + str.charCodeAt(index)) % 9;
  }

  return hash + 1;
}

function generateMagicNumber(shift = null) {
  const number = shift ?? crypto.randomInt(DEFAULT_RANDOM_MIN_SHIFT, MAX_SHIFT + 1);

  return {
    string: String(number).padStart(3, "0"),
    number,
  };
}

function getRandomVersionIndex(versionCount) {
  return crypto.randomInt(0, versionCount);
}

function rotateCharInAlphabet(char, alphabet, shift) {
  const index = alphabet.indexOf(char);

  if (index === -1) {
    return null;
  }

  const effectiveShift = resolveEffectiveShift(shift, alphabet.length);
  const rotatedIndex = normalizeModulo(index + effectiveShift, alphabet.length);

  return alphabet[rotatedIndex];
}

function rotateRussianChar(char, shift) {
  return rotateCharInAlphabet(char, RUSSIAN_UPPER, shift)
    || rotateCharInAlphabet(char, RUSSIAN_LOWER, shift);
}

function toUnicodeScalarIndex(codePoint) {
  if (!Number.isInteger(codePoint) || codePoint < 0 || codePoint > UNICODE_MAX_CODE_POINT) {
    return null;
  }

  if (codePoint >= SURROGATE_START && codePoint <= SURROGATE_END) {
    return null;
  }

  if (codePoint < SURROGATE_START) {
    return codePoint;
  }

  return codePoint - UNICODE_SURROGATE_COUNT;
}

function fromUnicodeScalarIndex(scalarIndex) {
  if (!Number.isInteger(scalarIndex) || scalarIndex < 0 || scalarIndex >= UNICODE_SCALAR_COUNT) {
    return null;
  }

  if (scalarIndex < SURROGATE_START) {
    return scalarIndex;
  }

  return scalarIndex + UNICODE_SURROGATE_COUNT;
}

function rotateUnicodeChar(char, shift) {
  const codePoint = char.codePointAt(0);

  if (codePoint === undefined) {
    return null;
  }

  const scalarIndex = toUnicodeScalarIndex(codePoint);

  if (scalarIndex === null) {
    return null;
  }

  const effectiveShift = resolveEffectiveShift(shift, UNICODE_SCALAR_COUNT);
  const rotatedScalarIndex = normalizeModulo(scalarIndex + effectiveShift, UNICODE_SCALAR_COUNT);
  const rotatedCodePoint = fromUnicodeScalarIndex(rotatedScalarIndex);

  if (rotatedCodePoint === null) {
    return null;
  }

  return String.fromCodePoint(rotatedCodePoint);
}

function applyRotatingShift({ text, alphabetLists, shift }) {
  const totalAlphabets = alphabetLists.length;
  const inputChars = Array.from(text);
  let resultText = "";

  for (let index = 0; index < inputChars.length; index += 1) {
    const char = inputChars[index];
    const currentAlphabet = alphabetLists[index % totalAlphabets];

    if (typeof currentAlphabet !== "string") {
      resultText += char;
      continue;
    }

    const alphabetIndex = currentAlphabet.indexOf(char);

    if (alphabetIndex === -1) {
      // Keep legacy substitution behavior while ensuring Russian and non-legacy Unicode symbols are reversible.
      const russianRotated = rotateRussianChar(char, shift);
      const unicodeRotated = russianRotated || rotateUnicodeChar(char, shift);
      resultText += unicodeRotated || char;
      continue;
    }

    const effectiveShift = resolveEffectiveShift(shift, currentAlphabet.length);
    const newIndex = normalizeModulo(alphabetIndex + effectiveShift, currentAlphabet.length);

    resultText += currentAlphabet[newIndex];
  }

  return resultText;
}

function encryptText({ text, alphabetId = DEFAULT_ALPHABET_ID, shift = null }) {
  const definition = getAlphabetDefinition(alphabetId);

  if (!definition) {
    throw new CipherApiError("Unsupported alphabet.", {
      status: 400,
      code: "UNSUPPORTED_ALPHABET",
    });
  }

  if (hasEncryptionTag(text)) {
    throw new CipherApiError("Text already contains an Enigma encryption tag.", {
      status: 409,
      code: "TEXT_ALREADY_ENCRYPTED",
    });
  }

  const versionIndex = getRandomVersionIndex(definition.alphabets.length);
  const alphabetLists = definition.alphabets[versionIndex];
  const magicNumber = generateMagicNumber(shift);
  const transformedText = applyRotatingShift({
    text,
    alphabetLists,
    shift: magicNumber.number,
  });
  const version = versionIndex + 1;
  const tag = buildEncryptionTag({ magicNumber: magicNumber.number, version });

  return {
    result: `${transformedText}${tag}`,
    meta: {
      apiVersion: CIPHER_API_VERSION,
      mode: "encrypt",
      alphabetId: definition.id,
      alphabetLabel: definition.label,
      shift: magicNumber.number,
      version: `EN_V${version}`,
      tagged: true,
    },
  };
}

function decryptText({ text, alphabetId = DEFAULT_ALPHABET_ID }) {
  const definition = getAlphabetDefinition(alphabetId);

  if (!definition) {
    throw new CipherApiError("Unsupported alphabet.", {
      status: 400,
      code: "UNSUPPORTED_ALPHABET",
    });
  }

  const parsedTag = parseEncryptionTag(text);

  if (!parsedTag) {
    throw new CipherApiError("A valid Enigma encryption tag is required for decrypt mode.", {
      status: 422,
      code: "ENIGMA_TAG_REQUIRED",
    });
  }

  const versionIndex = parsedTag.version - 1;

  if (versionIndex < 0 || versionIndex >= definition.alphabets.length) {
    throw new CipherApiError("The Enigma encryption tag references an unsupported version.", {
      status: 422,
      code: "UNSUPPORTED_ENIGMA_VERSION",
      details: { version: parsedTag.version },
    });
  }

  const alphabetLists = definition.alphabets[versionIndex];
  const result = applyRotatingShift({
    text: parsedTag.textWithoutTag,
    alphabetLists,
    shift: -parsedTag.magicNumber,
  });

  return {
    result,
    meta: {
      apiVersion: CIPHER_API_VERSION,
      mode: "decrypt",
      alphabetId: definition.id,
      alphabetLabel: definition.label,
      shift: parsedTag.magicNumber,
      version: `EN_V${parsedTag.version}`,
      tagged: false,
    },
  };
}

function transformCipher({ mode, text, alphabetId = DEFAULT_ALPHABET_ID, shift = null }) {
  const resolvedMode = mode === "auto" ? (hasEncryptionTag(text) ? "decrypt" : "encrypt") : mode;

  if (resolvedMode === "encrypt") {
    return encryptText({ text, alphabetId, shift });
  }

  if (resolvedMode === "decrypt") {
    return decryptText({ text, alphabetId });
  }

  throw new CipherApiError("Unsupported cipher mode.", {
    status: 400,
    code: "UNSUPPORTED_MODE",
  });
}

function getCipherOptions() {
  return {
    apiVersion: CIPHER_API_VERSION,
    modes: ["encrypt", "decrypt", "auto"],
    alphabets: getPublicAlphabetOptions(),
    shift: {
      min: 1,
      max: MAX_SHIFT,
      default: 7,
      randomWhenOmitted: true,
    },
    text: {
      maxLength: 1000,
    },
  };
}

module.exports = {
  decryptText,
  encryptText,
  getCipherOptions,
  hashToDigit,
  transformCipher,
};

