const router = require("express").Router();
const cipherController = require("../../features/cipher/cipher.controller");
const { createCipherRateLimiter } = require("../../middleware/security");

router.get("/options", cipherController.getOptions);
router.post("/transform", createCipherRateLimiter(), cipherController.transform);

module.exports = router;
