require("dotenv").config();

const databaseConfig = {
  username: process.env.DB_USER || "postgres",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "apifile_db",
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT || 5432),
  dialect: "postgres"
};

module.exports = {
  development: databaseConfig,
  test: databaseConfig,
  production: databaseConfig
};
