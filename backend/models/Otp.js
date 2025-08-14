const mongoose = require("mongoose");

const otpSchema = new mongoose.Schema(
  {
    phoneNumber: { type: String, required: true, unique: true, index: true },
    otpHash: { type: String, required: true },
    otpExpiration: { type: Date, required: true },
  },
  { timestamps: true }
);

otpSchema.index({ otpExpiration: 1 }, { expireAfterSeconds: 0 });


module.exports = mongoose.model("Otp", otpSchema);
