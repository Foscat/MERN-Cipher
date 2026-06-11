/**
 * @file app/features/cipher/cipher.constants.js
 * @description Public constants for the server-side Enigma cipher API.
 */

const CIPHER_API_VERSION = "ENIGMA_API_V1";
const DEFAULT_ALPHABET_ID = "enigma-legacy";
const DEFAULT_MODE = "auto";
const MAX_TEXT_LENGTH = 1000;
const MIN_SHIFT = 1;
const MAX_SHIFT = 999;
const DEFAULT_RANDOM_MIN_SHIFT = 5;
const SUPPORTED_MODES = new Set(["encrypt", "decrypt", "auto"]);
const TAG_PATTERN = /\[([A-Z]{3})\]\[([A-Z]{2})\]\s*$/u;

module.exports = {
  CIPHER_API_VERSION,
  DEFAULT_ALPHABET_ID,
  DEFAULT_MODE,
  MAX_TEXT_LENGTH,
  MIN_SHIFT,
  MAX_SHIFT,
  DEFAULT_RANDOM_MIN_SHIFT,
  SUPPORTED_MODES,
  TAG_PATTERN,
};
