const { Sequelize } = require("sequelize");

const sequelize = new Sequelize(
  process.env.DB_NAME || "apifile_db",
  process.env.DB_USER || "postgres",
  process.env.DB_PASSWORD || "",
  {
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT || 5432),
    dialect: "postgres",
    logging: false
  }
);

async function connectDatabase() {
  await sequelize.authenticate();
  await sequelize.sync();
  console.log("Koneksi PostgreSQL berhasil.");
}

module.exports = { sequelize, connectDatabase };
