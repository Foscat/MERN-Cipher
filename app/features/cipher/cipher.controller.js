/**
 * @file app/features/cipher/cipher.controller.js
 * @description Express controllers for the Enigma cipher API.
 */

const { getCipherOptions, transformCipher } = require("./cipher.service");
const { validateTransformPayload } = require("./cipher.validators");

function getOptions(req, res) {
  res.json({
    success: true,
    data: getCipherOptions(),
  });
}

function transform(req, res, next) {
  try {
    const payload = validateTransformPayload(req.body);
    const transformed = transformCipher(payload);

    res.json({
      success: true,
      data: {
        mode: transformed.meta.mode,
        inputLength: Array.from(payload.text).length,
        outputLength: Array.from(transformed.result).length,
        result: transformed.result,
        meta: transformed.meta,
      },
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getOptions,
  transform,
};
