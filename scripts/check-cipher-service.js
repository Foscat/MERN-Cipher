const { transformCipher } = require("../app/features/cipher/cipher.service");

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

const text = "The future belongs to those who encrypt it.";
const encrypted = transformCipher({
  mode: "encrypt",
  text,
  alphabetId: "enigma-legacy",
  shift: 7,
});

assert(encrypted.result !== text, "Encrypted output should differ from input.");
assert(/\[[A-Z]{3}\]\[[A-Z]{2}\]$/.test(encrypted.result), "Encrypted output should include a bracket tag.");

const decrypted = transformCipher({
  mode: "decrypt",
  text: encrypted.result,
  alphabetId: "enigma-legacy",
});

assert(decrypted.result === text, "Decrypted output should round-trip to the original input.");

const autoDecrypted = transformCipher({
  mode: "auto",
  text: encrypted.result,
  alphabetId: "enigma-legacy",
});

assert(autoDecrypted.result === text, "Auto mode should decrypt tagged text.");

let invalidTagFailed = false;

try {
  transformCipher({
    mode: "decrypt",
    text: "not tagged",
    alphabetId: "enigma-legacy",
  });
} catch (error) {
  invalidTagFailed = error.code === "ENIGMA_TAG_REQUIRED";
}

assert(invalidTagFailed, "Invalid decrypt input should throw ENIGMA_TAG_REQUIRED.");

console.log("Cipher service check passed.");
