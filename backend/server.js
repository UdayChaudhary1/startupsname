require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const helmet = require("helmet");
const cors = require("cors");
const rateLimit = require("express-rate-limit");

const authRoutes = require("./routes/auth");

const app = express();
app.use(helmet());
app.use(cors({ origin: true }));
app.use(express.json());

// Basic rate limits
app.use("/api/auth/request-otp", rateLimit({ windowMs: 60 * 1000, max: 5 })); // 5 requests/min per IP
app.use("/api/auth/verify-otp", rateLimit({ windowMs: 60 * 1000, max: 10 }));

app.use("/api/auth", authRoutes);

const PORT = process.env.PORT || 3000;
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("Mongo connected");
    app.listen(PORT, () => console.log(`Server listening ${PORT}`));
  })
  .catch((err) => {
    console.error("Mongo connection error", err);
  });
