const jwt = require("jsonwebtoken");

function authMiddleware(req, res, next) {
  const authorization = req.get("authorization");
  if (!authorization || !authorization.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Gunakan token dengan format Bearer." });
  }

  try {
    req.user = jwt.verify(authorization.slice(7), process.env.JWT_SECRET, {
      algorithms: ["HS256"]
    });
    return next();
  } catch (error) {
    return res.status(401).json({ message: "Token tidak valid atau telah kedaluwarsa." });
  }
}

module.exports = authMiddleware;
