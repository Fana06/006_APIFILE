const { Genre } = require("../models");

async function getAll(_req, res, next) {
  try {
    return res.status(200).json(await Genre.findAll({ order: [["id", "ASC"]] }));
  } catch (error) {
    return next(error);
  }
}

async function getById(req, res, next) {
  try {
    const genre = await Genre.findByPk(req.params.id);
    if (!genre) return res.status(404).json({ message: "Genre tidak ditemukan." });
    return res.status(200).json(genre);
  } catch (error) {
    return next(error);
  }
}

async function create(req, res, next) {
  const { nama, deskripsi } = req.body || {};
  if (typeof nama !== "string" || !nama.trim()) {
    return res.status(400).json({ message: "Nama genre wajib diisi." });
  }

  try {
    const genre = await Genre.create({
      nama: nama.trim(),
      deskripsi: typeof deskripsi === "string" ? deskripsi.trim() || null : null
    });
    return res.status(201).json({ message: "Genre berhasil ditambahkan.", data: genre });
  } catch (error) {
    return next(error);
  }
}

async function update(req, res, next) {
  const { nama, deskripsi } = req.body || {};
  if ((nama !== undefined && (typeof nama !== "string" || !nama.trim())) ||
      (deskripsi !== undefined && typeof deskripsi !== "string")) {
    return res.status(400).json({ message: "Nama dan deskripsi genre tidak valid." });
  }

  try {
    const genre = await Genre.findByPk(req.params.id);
    if (!genre) return res.status(404).json({ message: "Genre tidak ditemukan." });
    await genre.update({
      ...(nama !== undefined ? { nama: nama.trim() } : {}),
      ...(deskripsi !== undefined ? { deskripsi: deskripsi.trim() || null } : {})
    });
    return res.status(200).json({ message: "Genre berhasil diperbarui.", data: genre });
  } catch (error) {
    return next(error);
  }
}

async function remove(req, res, next) {
  try {
    const genre = await Genre.findByPk(req.params.id);
    if (!genre) return res.status(404).json({ message: "Genre tidak ditemukan." });
    if (await genre.countKomik()) {
      return res.status(409).json({ message: "Genre masih digunakan oleh komik dan tidak dapat dihapus." });
    }
    await genre.destroy();
    return res.status(200).json({ message: "Genre berhasil dihapus." });
  } catch (error) {
    return next(error);
  }
}

module.exports = { getAll, getById, create, update, remove };
