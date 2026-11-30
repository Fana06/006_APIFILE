const { Komik, Penulis, Genre } = require("../models");
const { sequelize } = require("../models");
const { parseGenreIds } = require("../utils/genreIds");
const { removeUploadedFile } = require("../utils/files");

const includeRelations = [
  { model: Penulis, as: "penulis", attributes: ["id", "nama", "email"] },
  { model: Genre, as: "genre", through: { attributes: [] } }
];

function parseYear(value, required) {
  if (value === undefined && !required) return undefined;
  const year = Number(value);
  const currentYear = new Date().getFullYear();
  if (!Number.isInteger(year) || year < 1 || year > currentYear + 1) {
    throw Object.assign(new Error("tahun_terbit harus berupa tahun yang valid."), { status: 400 });
  }
  return year;
}

async function validateGenres(ids) {
  if (ids === undefined) return undefined;
  const genres = await Genre.findAll({ where: { id: ids } });
  if (genres.length !== ids.length) {
    throw Object.assign(new Error("Satu atau beberapa genre tidak ditemukan."), { status: 404 });
  }
  return genres;
}

async function getAll(_req, res, next) {
  try {
    return res.status(200).json(await Komik.findAll({
      include: includeRelations,
      order: [["id", "ASC"]]
    }));
  } catch (error) {
    return next(error);
  }
}

async function getById(req, res, next) {
  try {
    const komik = await Komik.findByPk(req.params.id, { include: includeRelations });
    if (!komik) return res.status(404).json({ message: "Komik tidak ditemukan." });
    return res.status(200).json(komik);
  } catch (error) {
    return next(error);
  }
}

async function create(req, res, next) {
  try {
    const { judul, sinopsis, tahun_terbit, genre_ids } = req.body || {};
    if (typeof judul !== "string" || !judul.trim() ||
        typeof sinopsis !== "string" || !sinopsis.trim()) {
      throw Object.assign(new Error("Judul dan sinopsis wajib diisi."), { status: 400 });
    }

    const parsedGenres = parseGenreIds(genre_ids);
    const genres = await validateGenres(parsedGenres);
    const komik = await sequelize.transaction(async (transaction) => {
      const created = await Komik.create({
        judul: judul.trim(),
        sinopsis: sinopsis.trim(),
        tahun_terbit: parseYear(tahun_terbit, true),
        gambar: req.file ? req.file.filename : null,
        penulis_id: req.user.id
      }, { transaction });
      if (genres) await created.setGenre(genres, { transaction });
      return created;
    });

    const result = await Komik.findByPk(komik.id, { include: includeRelations });
    return res.status(201).json({ message: "Komik berhasil ditambahkan.", data: result });
  } catch (error) {
    if (req.file) {
      try {
        await removeUploadedFile(req.file.filename);
      } catch (cleanupError) {
        return next(cleanupError);
      }
    }
    return next(error);
  }
}

async function update(req, res, next) {
  let komik;
  try {
    komik = await Komik.findByPk(req.params.id);
    if (!komik) {
      await removeUploadedFile(req.file && req.file.filename);
      return res.status(404).json({ message: "Komik tidak ditemukan." });
    }
    if (komik.penulis_id !== req.user.id) {
      await removeUploadedFile(req.file && req.file.filename);
      return res.status(403).json({ message: "Anda tidak memiliki akses untuk mengubah komik ini." });
    }

    const { judul, sinopsis, tahun_terbit, genre_ids } = req.body || {};
    const changes = {};
    if (judul !== undefined) {
      if (typeof judul !== "string" || !judul.trim()) {
        throw Object.assign(new Error("Judul tidak boleh kosong."), { status: 400 });
      }
      changes.judul = judul.trim();
    }
    if (sinopsis !== undefined) {
      if (typeof sinopsis !== "string" || !sinopsis.trim()) {
        throw Object.assign(new Error("Sinopsis tidak boleh kosong."), { status: 400 });
      }
      changes.sinopsis = sinopsis.trim();
    }
    if (tahun_terbit !== undefined) changes.tahun_terbit = parseYear(tahun_terbit, false);

    const genres = await validateGenres(parseGenreIds(genre_ids));
    if (req.file) changes.gambar = req.file.filename;
    const previousImage = komik.gambar;
    await sequelize.transaction(async (transaction) => {
      if (Object.keys(changes).length) await komik.update(changes, { transaction });
      if (genres) await komik.setGenre(genres, { transaction });
    });

    if (req.file && previousImage) await removeUploadedFile(previousImage);
    const result = await Komik.findByPk(komik.id, { include: includeRelations });
    return res.status(200).json({ message: "Komik berhasil diperbarui.", data: result });
  } catch (error) {
    if (req.file) {
      try {
        await removeUploadedFile(req.file.filename);
      } catch (cleanupError) {
        return next(cleanupError);
      }
    }
    return next(error);
  }
}

async function remove(req, res, next) {
  try {
    const komik = await Komik.findByPk(req.params.id);
    if (!komik) return res.status(404).json({ message: "Komik tidak ditemukan." });
    if (komik.penulis_id !== req.user.id) {
      return res.status(403).json({ message: "Anda tidak memiliki akses untuk menghapus komik ini." });
    }
    const filename = komik.gambar;
    await komik.destroy();
    await removeUploadedFile(filename);
    return res.status(200).json({ message: "Komik berhasil dihapus." });
  } catch (error) {
    return next(error);
  }
}

module.exports = { getAll, getById, create, update, remove };
