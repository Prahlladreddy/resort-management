const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const cookieParser = require("cookie-parser");
require("dotenv").config();

const connectDB = require("./config/db");

const app = express();

// Connect to MongoDB
connectDB();

// Security & parsing middleware
app.use(helmet({
  crossOriginResourcePolicy: false,
  contentSecurityPolicy: false, // Disable for easier local development with multiple origins
}));

const allowedOrigin = process.env.FRONTEND_ORIGIN || '*';

app.use(
  cors({
    origin: allowedOrigin === '*' ? '*' : allowedOrigin,
    credentials: allowedOrigin !== '*',  // credentials can't be used with wildcard
  })
);

app.use(express.json());
app.use(cookieParser());

// Request Logger
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// Rate limiting for auth routes
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { msg: "Too many requests, please try again later." }
});

// Rate limiting for payment routes (higher limit due to 3s polling)
const paymentLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 1000,
  message: { msg: "Too many payment requests, please try again later." }
});

app.use("/api/auth", authLimiter);
app.use("/api/payment", paymentLimiter);

// Routes
app.use("/api/rooms", require("./routes/roomRoutes"));
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/bookings", require("./routes/bookingRoutes"));
app.use("/api/payment", require("./routes/paymentRoutes"));
app.use("/api/contact", require("./routes/contactRoutes"));
app.use("/api/dining", require("./routes/diningRoutes"));

// Health check
app.get("/", (req, res) => {
  res.send("Backend is running successfully 🚀");
});

// Global error handler
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  res.status(500).json({ msg: "Internal server error" });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  const serverId = Math.random().toString(36).substring(7).toUpperCase();
  global.serverId = serverId; // Set global for routes to access
  console.log(`Server [${serverId}] running on port ${PORT} at ${new Date().toLocaleTimeString()}`);
  console.log(`API URL: http://localhost:${PORT}/api`);
});

