const crypto = require("crypto");
const jwt = require("jsonwebtoken");

function generateAccessToken(user) {
  const payload = { sub: String(user._id), phoneNumber: user.phoneNumber };
  return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: "15m" });
}

function generateRefreshToken() {
  return crypto.randomBytes(64).toString("base64url");
}

function hashToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

module.exports = { generateAccessToken, generateRefreshToken, hashToken };
