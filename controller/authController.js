const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { UniqueConstraintError } = require("sequelize");
const { Penulis } = require("../models");

async function register(req, res, next) {
  const { nama, email, password } = req.body || {};
  if (typeof nama !== "string" || !nama.trim() ||
      typeof email !== "string" || !email.trim() ||
      typeof password !== "string" || password.length < 8) {
    return res.status(400).json({
      message: "Nama, email, dan password minimal 8 karakter wajib diisi."
    });
  }

  try {
    const normalizedEmail = email.trim().toLowerCase();
    const existing = await Penulis.findOne({ where: { email: normalizedEmail } });
    if (existing) return res.status(409).json({ message: "Email sudah terdaftar." });

    const hashedPassword = await bcrypt.hash(password, 10);
    const penulis = await Penulis.create({
      nama: nama.trim(),
      email: normalizedEmail,
      password: hashedPassword
    });

    return res.status(201).json({
      message: "Registrasi berhasil.",
      data: { id: penulis.id, nama: penulis.nama, email: penulis.email }
    });
  } catch (error) {
    if (error instanceof UniqueConstraintError) {
      return res.status(409).json({ message: "Email sudah terdaftar." });
    }
    return next(error);
  }
}

async function login(req, res, next) {
  const { email, password } = req.body || {};
  if (typeof email !== "string" || !email.trim() || typeof password !== "string" || !password) {
    return res.status(400).json({ message: "Email dan password wajib diisi." });
  }

  try {
    const penulis = await Penulis.unscoped().findOne({
      where: { email: email.trim().toLowerCase() }
    });
    const validPassword = penulis && await bcrypt.compare(password, penulis.password);
    if (!validPassword) return res.status(401).json({ message: "Email atau password salah." });

    const token = jwt.sign(
      { id: penulis.id, nama: penulis.nama, email: penulis.email },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES || "1d", algorithm: "HS256" }
    );
    return res.status(200).json({ message: "Login berhasil.", token });
  } catch (error) {
    return next(error);
  }
}

module.exports = { register, login };
