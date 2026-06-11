const router = require("express").Router();
const healthController = require("../../controllers/health");
const cipherRoutes = require("./cipher");
const userRoutes = require("./users");

router.get("/health", healthController.status);
router.use("/cipher", cipherRoutes);

// Template routes are retained as a known-good MERN reference while the
// Enigma-specific API surface is built out under /api/cipher.
router.use("/users", userRoutes);

module.exports = router;
