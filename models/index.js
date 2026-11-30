const { sequelize } = require("../config/db");

const Penulis = require("./penulis")(sequelize);
const Genre = require("./genre")(sequelize);
const Komik = require("./komik")(sequelize);

Penulis.hasMany(Komik, { foreignKey: "penulis_id", as: "komik" });
Komik.belongsTo(Penulis, { foreignKey: "penulis_id", as: "penulis" });
Komik.belongsToMany(Genre, {
  through: "komik_genre",
  foreignKey: "komik_id",
  otherKey: "genre_id",
  as: "genre"
});
Genre.belongsToMany(Komik, {
  through: "komik_genre",
  foreignKey: "genre_id",
  otherKey: "komik_id",
  as: "komik"
});

module.exports = { sequelize, Penulis, Genre, Komik };
