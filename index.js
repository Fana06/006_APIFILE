require("dotenv").config();

const express = require("express");
const path = require("path");
const { connectDatabase } = require("./config/db");
const apiRoutes = require("./routes/api");
const errorMiddleware = require("./middleware/errorMiddleware");

const app = express();

app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));
app.use("/uploads", express.static(path.resolve(process.cwd(), "uploads")));
app.get("/", (_req, res) => res.status(200).json({ message: "API komik aktif." }));
app.use("/api", apiRoutes);
app.use((_req, res) => res.status(404).json({ message: "Endpoint tidak ditemukan." }));
app.use(errorMiddleware);

async function startServer() {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    throw new Error("JWT_SECRET wajib diisi dengan minimal 32 karakter.");
  }

  await connectDatabase();
  const port = Number(process.env.PORT || 3000);
  app.listen(port, () => {
    console.log(`Server berjalan di http://localhost:${port}`);
  });
}

if (require.main === module) {
  startServer().catch((error) => {
    console.error("Server gagal dijalankan:", error.message);
    process.exitCode = 1;
  });
}

module.exports = app;
