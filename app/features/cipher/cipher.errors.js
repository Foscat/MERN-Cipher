/**
 * @file app/features/cipher/cipher.errors.js
 * @description Small HTTP-aware error type for cipher API failures.
 */

class CipherApiError extends Error {
  constructor(message, { status = 400, code = "CIPHER_ERROR", details = null } = {}) {
    super(message);
    this.name = "CipherApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

module.exports = { CipherApiError };
