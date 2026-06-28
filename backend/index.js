require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./src/db/connect");

const authRoutes = require("./src/routes/auth");
const usersRoutes = require("./src/routes/users");

const app = express();

// ================= CORS =================
app.use(
  cors({
    origin: "*",
    credentials: false,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// Preflight
app.use((req, res, next) => {
  if (req.method === "OPTIONS") return res.sendStatus(204);
  next();
});

// ================= BODY PARSER =================
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));

// ================= HEALTH CHECK =================
app.get("/", (req, res) => res.status(200).send("API OK"));
app.get("/ping", (req, res) =>
  res.json({ ok: true, time: new Date().toISOString() })
);

// ================= ROUTES =================
app.use("/auth", authRoutes);
app.use("/users", usersRoutes);
app.use("/leads", leadsRoutes);

// 404
app.use((req, res) => {
  res.status(404).json({ message: "Route not found", path: req.originalUrl });
});

// Error handler
app.use((err, req, res, next) => {
  console.error("Server error:", err);
  const message =
    process.env.NODE_ENV === "production"
      ? "Server error"
      : err?.message || String(err);
  res.status(500).json({ message });
});

// ================= STARTUP =================
const PORT = process.env.PORT || 5000;

async function start() {
  try {
    await connectDB();
    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (e) {
    console.error("DB connect failed:", e?.message || e);
    process.exit(1);
  }
}

start();
