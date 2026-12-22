const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const cookieParser = require("cookie-parser");
const rateLimit = require("express-rate-limit");
const authRoutes = require("./routes/authRoutes");
const taskRoutes = require("./routes/taskRoutes");

const app = express();
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_ORIGIN || "http://localhost:5173", credentials: true }));
app.use(express.json({ limit: "10kb" }));
app.use(cookieParser());
if (process.env.NODE_ENV !== "test") app.use(morgan("dev"));
app.use("/api", rateLimit({ windowMs: 15 * 60 * 1000, limit: 200, standardHeaders: true, legacyHeaders: false }));
app.get("/api/health", (req, res) => res.json({ success: true, message: "API is running." }));
app.use("/api/auth", authRoutes);
app.use("/api/tasks", taskRoutes);
app.use((req, res) => res.status(404).json({ success: false, message: "Endpoint not found." }));
app.use((err, req, res, next) => {
  console.error(err);
  if (err.name === "ValidationError") return res.status(400).json({ success: false, message: err.message });
  if (err.name === "CastError") return res.status(400).json({ success: false, message: "Invalid resource ID." });
  res.status(500).json({ success: false, message: "An unexpected server error occurred." });
});
module.exports = app;
