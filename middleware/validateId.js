function validateId(req, res, next) {
  if (!/^[1-9]\d*$/.test(req.params.id)) {
    return res.status(400).json({ message: "ID harus berupa bilangan bulat positif." });
  }
  return next();
}

module.exports = validateId;
