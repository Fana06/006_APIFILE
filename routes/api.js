const express = require("express");
const authController = require("../controller/authController");
const genreController = require("../controller/genreController");
const komikController = require("../controller/komikController");
const authMiddleware = require("../middleware/authMiddleware");
const uploadMiddleware = require("../middleware/uploadMiddleware");
const validateId = require("../middleware/validateId");

const router = express.Router();

router.post("/register", authController.register);
router.post("/login", authController.login);

router.use(authMiddleware);

router.get("/genre", genreController.getAll);
router.get("/genre/:id", validateId, genreController.getById);
router.post("/genre", genreController.create);
router.put("/genre/:id", validateId, genreController.update);
router.delete("/genre/:id", validateId, genreController.remove);

router.get("/komik", komikController.getAll);
router.get("/komik/:id", validateId, komikController.getById);
router.post("/komik", uploadMiddleware.single("gambar"), komikController.create);
router.put("/komik/:id", validateId, uploadMiddleware.single("gambar"), komikController.update);
router.delete("/komik/:id", validateId, komikController.remove);

module.exports = router;
