const { DataTypes } = require("sequelize");

module.exports = (sequelize) => sequelize.define("Penulis", {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  nama: {
    type: DataTypes.STRING(120),
    allowNull: false
  },
  email: {
    type: DataTypes.STRING(254),
    allowNull: false,
    unique: true,
    validate: { isEmail: true }
  },
  password: {
    type: DataTypes.STRING,
    allowNull: false
  }
}, {
  tableName: "penulis",
  defaultScope: {
    attributes: { exclude: ["password"] }
  }
});
