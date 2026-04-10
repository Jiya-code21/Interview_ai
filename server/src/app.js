const express = require("express");
const cookieParser = require("cookie-parser");
const cors = require("cors");

const app = express();

// Middleware
app.use(express.json());
app.use(cookieParser());

// CORS Configuration
app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "https://interview-ai-frontend-ccym.onrender.com",
    ],
    credentials: true,
  })
);

// Fix for Cross-Origin-Opener-Policy issue (Google Login Popup)
app.use((req, res, next) => {
  res.setHeader("Cross-Origin-Opener-Policy", "same-origin-allow-popups");
  res.setHeader("Cross-Origin-Embedder-Policy", "unsafe-none");
  next();
});

// Routes
const authRouter = require("./routes/auth.routes");
const interviewRouter = require("./routes/interview.routes");

app.use("/api/auth", authRouter);
app.use("/api/interview", interviewRouter);

// ✅ Health Check Route (For UptimeRobot & Render)
app.get("/health", (req, res) => {
  res.status(200).json({
    status: "OK",
    message: "Interview AI Backend is Running 🚀",
    timestamp: new Date().toISOString(),
  });
});

// ✅ Root Route (Prevents 404 on Base URL)
app.get("/", (req, res) => {
  res.status(200).send("Interview AI Backend is Live 🚀");
});

// Export App
module.exports = app;