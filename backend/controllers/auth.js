const otpGenerator = require("otp-generator");
const twilio = require("twilio");
const crypto = require("crypto");

const { normalizePhoneNumber } = require("../utils/phone");
const {
  generateAccessToken,
  generateRefreshToken,
  hashToken,
} = require("../utils/token");

const User = require("../models/User");
const Otp = require("../models/Otp");
const RefreshToken = require("../models/RefreshToken");

const twilioClient = new twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
);

// 5 minutes
const OTP_TTL_MS = 5 * 60 * 1000;

// 7 days 
function refreshExpiry() {
  const days = parseInt(process.env.REFRESH_TOKEN_EXPIRES_DAYS || "7", 10);
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000);
  // return new Date(Date.now() + 60 * 1000);
}

async function sendOtp(req, res) {
  try {
    const { phoneNumber } = req.body;
    const normalized = normalizePhoneNumber(phoneNumber);
    if (!normalized)
      return res.status(400).json({ error: "Invalid phone number" });

    const otp = otpGenerator.generate(6, {
      digits: true,
      upperCaseAlphabets: false,
      lowerCaseAlphabets: false,
      specialChars: false,
    });

    // hash otp before storing
    const otpHash = crypto.createHash("sha256").update(otp).digest("hex");
    const expires = new Date(Date.now() + OTP_TTL_MS);

    await Otp.findOneAndUpdate(
      { phoneNumber: normalized },
      { otpHash, otpExpiration: expires },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    await twilioClient.messages.create({
      to: normalized,
      from: process.env.TWILIO_PHONE_NUMBER,
      body: `Your OTP is ${otp}. It expires in 5 minutes.`,
    });

    return res.status(200).json({ ok: true, message: "OTP sent" });
  } catch (err) {
    console.error("sendOtp error:", err);
    return res.status(500).json({ error: "Failed to send OTP" });
  }
}

async function verifyOtp(req, res) {
  try {
    const { phoneNumber, code } = req.body;
    const normalized = normalizePhoneNumber(phoneNumber);
    if (!normalized || !code) {
      return res
        .status(400)
        .json({ error: "phoneNumber and code are required" });
    }

    const record = await Otp.findOne({ phoneNumber: normalized });
    if (!record) return res.status(404).json({ error: "OTP not found" });
    if (record.otpExpiration < new Date())
      return res.status(400).json({ error: "OTP expired" });

    const codeHash = crypto
      .createHash("sha256")
      .update(String(code))
      .digest("hex");
    if (codeHash !== record.otpHash)
      return res.status(400).json({ error: "Invalid OTP" });

    await Otp.deleteOne({ phoneNumber: normalized });

    let user = await User.findOne({ phoneNumber: normalized });
    if (!user) {
      user = await User.create({
        phoneNumber: normalized,
        lastLoginAt: new Date(),
      });
    } else {
      user.lastLoginAt = new Date();
      await user.save();
    }

    const accessToken = generateAccessToken(user);
    const plaintextRefresh = generateRefreshToken();
    const tokenHash = hashToken(plaintextRefresh);

    await RefreshToken.create({
      user: user._id,
      tokenHash,
      expiresAt: refreshExpiry(),
    });

    return res.json({
      ok: true,
      accessToken,
      refreshToken: plaintextRefresh,
      user: {
        id: user._id,
        phoneNumber: user.phoneNumber,
        name: user.name || null,
      },
    });
  } catch (err) {
    console.error("verifyOtp error:", err);
    return res.status(500).json({ error: "Verification failed" });
  }
}

async function refresh(req, res) {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken)
      return res.status(400).json({ error: "refreshToken required" });

    const tokenHash = hashToken(refreshToken);
    const stored = await RefreshToken.findOne({ tokenHash }).populate("user");

    if (!stored)
      return res.status(401).json({ error: "Invalid refresh token" });
    if (stored.expiresAt < new Date()) {
      await RefreshToken.deleteOne({ _id: stored._id });
      return res.status(401).json({ error: "Refresh token expired" });
    }

    // Rotate: delete old token and issue new pair
    await RefreshToken.deleteOne({ _id: stored._id });

    const accessToken = generateAccessToken(stored.user);
    const newRefresh = generateRefreshToken();
    const newHash = hashToken(newRefresh);

    await RefreshToken.create({
      user: stored.user._id,
      tokenHash: newHash,
      expiresAt: refreshExpiry(),
    });

    res.json({ accessToken, refreshToken: newRefresh });
  } catch (err) {
    console.error("refresh error:", err);
    return res.status(500).json({ error: "Could not refresh token" });
  }
}

async function logout(req, res) {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken)
      return res.status(400).json({ error: "refreshToken required" });

    const tokenHash = hashToken(refreshToken);
    await RefreshToken.deleteOne({ tokenHash });

    return res.json({ ok: true });
  } catch (err) {
    console.error("logout error:", err);
    return res.status(500).json({ error: "Logout failed" });
  }
}

module.exports = { sendOtp, verifyOtp, refresh, logout };
