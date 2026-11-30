const { DataTypes } = require("sequelize");

module.exports = (sequelize) => sequelize.define("Komik", {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  judul: {
    type: DataTypes.STRING(200),
    allowNull: false
  },
  sinopsis: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  tahun_terbit: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: { min: 1, max: 9999 }
  },
  gambar: {
    type: DataTypes.STRING,
    allowNull: true
  },
  penulis_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  }
}, {
  tableName: "komik"
});
