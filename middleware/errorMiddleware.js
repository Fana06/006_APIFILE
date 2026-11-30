const multer = require("multer");
const { UniqueConstraintError, ValidationError, ForeignKeyConstraintError } = require("sequelize");

function errorMiddleware(error, _req, res, _next) {
  if (error instanceof multer.MulterError) {
    const message = error.code === "LIMIT_FILE_SIZE"
      ? "Ukuran gambar maksimal 2 MB."
      : "Permintaan unggah gambar tidak valid.";
    return res.status(400).json({ message });
  }

  if (error instanceof UniqueConstraintError) {
    return res.status(409).json({ message: "Data dengan nilai tersebut sudah terdaftar." });
  }
  if (error instanceof ValidationError) {
    return res.status(400).json({ message: error.errors.map((item) => item.message).join(", ") });
  }
  if (error instanceof ForeignKeyConstraintError) {
    return res.status(409).json({ message: "Data masih digunakan oleh data lain." });
  }
  if (error.status === 400 && error.type === "entity.parse.failed") {
    return res.status(400).json({ message: "Format JSON tidak valid." });
  }
  if (error.status && error.status < 500) {
    return res.status(error.status).json({ message: error.message });
  }

  console.error(error);
  return res.status(500).json({ message: "Terjadi kesalahan pada server." });
}

module.exports = errorMiddleware;
