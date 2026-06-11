/**
 * @file app/features/cipher/cipher.tags.js
 * @description Encryption tag parsing and formatting helpers.
 */

const { TAG_PATTERN } = require("./cipher.constants");

const TAG_DIGIT_ALPHABET = "QWERTYUIOP";
const MAGIC_TAG_KEY = 4;

function normalizeKey(key) {
  const numericKey = Number.parseInt(key, 10);
  return Number.isInteger(numericKey) ? numericKey : 0;
}

function normalizeModulo(value, modulo) {
  const remainder = value % modulo;
  return remainder < 0 ? remainder + modulo : remainder;
}

function toPaddedNumericString(value, width) {
  const number = Number.parseInt(value, 10);

  if (!Number.isInteger(number) || number < 0) {
    throw new Error("Tag value must be a non-negative integer.");
  }

  return String(number).padStart(width, "0");
}

function encodeDigits(digitString, key) {
  const normalizedKey = normalizeKey(key);

  return [...digitString].map((digit, index) => {
    const numericDigit = Number.parseInt(digit, 10);

    if (!Number.isInteger(numericDigit)) {
      throw new Error("Tag source contains non-digit characters.");
    }

    const encryptedDigit = normalizeModulo(numericDigit + normalizedKey + index, 10);
    return TAG_DIGIT_ALPHABET[encryptedDigit];
  }).join("");
}

function decodeDigits(encodedString, key) {
  const normalizedKey = normalizeKey(key);
  let decodedDigits = "";

  for (let index = 0; index < encodedString.length; index += 1) {
    const encodedChar = encodedString[index];
    const encodedDigit = TAG_DIGIT_ALPHABET.indexOf(encodedChar);

    if (encodedDigit < 0) {
      return null;
    }

    const decodedDigit = normalizeModulo(encodedDigit - normalizedKey - index, 10);
    decodedDigits += String(decodedDigit);
  }

  return decodedDigits;
}

function buildEncryptionTag({ magicNumber, version }) {
  const magicString = toPaddedNumericString(magicNumber, 3);
  const versionString = toPaddedNumericString(version, 2);
  const encryptedMagic = encodeDigits(magicString, MAGIC_TAG_KEY);
  const encryptedVersion = encodeDigits(versionString, magicNumber % 10);

  return `[${encryptedMagic}][${encryptedVersion}]`;
}

function parseEncryptionTag(text = "") {
  const source = String(text).replace(/\s+$/u, "");
  const match = source.match(TAG_PATTERN);

  if (!match) {
    return null;
  }

  const [rawTag, encryptedMagic, encryptedVersion] = match;
  const decodedMagic = decodeDigits(encryptedMagic, MAGIC_TAG_KEY);

  if (!decodedMagic) {
    return null;
  }

  const magicNumber = Number.parseInt(decodedMagic, 10);

  if (!Number.isInteger(magicNumber)) {
    return null;
  }

  const decodedVersion = decodeDigits(encryptedVersion, magicNumber % 10);

  if (!decodedVersion) {
    return null;
  }

  const version = Number.parseInt(decodedVersion, 10);

  if (!Number.isInteger(version)) {
    return null;
  }

  return {
    rawTag,
    encryptedMagic,
    encryptedVersion,
    magicString: decodedMagic,
    magicNumber,
    versionString: decodedVersion,
    version,
    textWithoutTag: source.slice(0, source.length - rawTag.length),
  };
}

function hasEncryptionTag(text = "") {
  const source = String(text).replace(/\s+$/u, "");
  return TAG_PATTERN.test(source);
}

module.exports = {
  buildEncryptionTag,
  parseEncryptionTag,
  hasEncryptionTag,
};
