const fs = require("fs");
const path = require("path");
const { randomUUID } = require("crypto");
const multer = require("multer");
const { uploadDirectory } = require("../utils/files");

fs.mkdirSync(uploadDirectory, { recursive: true });

const mimeExtensions = {
  "image/jpeg": ".jpg",
  "image/png": ".png"
};

const storage = multer.diskStorage({
  destination: (_req, _file, callback) => callback(null, uploadDirectory),
  filename: (_req, file, callback) => {
    callback(null, `${randomUUID()}${mimeExtensions[file.mimetype] || path.extname(file.originalname).toLowerCase()}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 2 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase();
    const valid = mimeExtensions[file.mimetype] &&
      (extension === ".jpg" || extension === ".jpeg" || extension === ".png");

    if (!valid) {
      return callback(Object.assign(
        new Error("Hanya gambar JPG, JPEG, dan PNG yang diperbolehkan."),
        { status: 400 }
      ));
    }
    return callback(null, true);
  }
});

module.exports = upload;
