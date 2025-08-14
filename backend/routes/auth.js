const express = require("express");
const router = express.Router();
const auth = require("../controllers/auth");
const { authMiddleware } = require("../middlewares/auth");

router.post("/send-otp", auth.sendOtp);
router.post("/verify-otp", auth.verifyOtp);
router.post("/refresh", auth.refresh);
router.post("/logout", auth.logout);
router.get("/me", authMiddleware, (req, res) => {
  res.json({ ok: true, user: req.user });
});


module.exports = router;
