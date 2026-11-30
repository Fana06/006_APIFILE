const fs = require("fs/promises");
const path = require("path");

const uploadDirectory = path.resolve(process.cwd(), "uploads");

async function removeUploadedFile(filename) {
  if (!filename || path.basename(filename) !== filename) return;

  try {
    await fs.unlink(path.join(uploadDirectory, filename));
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
}

module.exports = { uploadDirectory, removeUploadedFile };
