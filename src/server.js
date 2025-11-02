// src/server.js
import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import rateLimit from "express-rate-limit";
import fs from "fs";
import http from "http";
import path from "path";
import { Server } from "socket.io";
import { fileURLToPath } from "url";

import swaggerUi from "swagger-ui-express";
import { connectDB } from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import pollRoutes from "./routes/pollRoutes.js";
import voteRoutes from "./routes/voteRoutes.js";

dotenv.config();
await connectDB();

// 1) Create app/server/io FIRST
const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

// 2) Core middleware
app.use(cors());
app.use(express.json());

// 3) Rate limiting (AFTER app is created)
const limiter = rateLimit({
  windowMs: 60_000, // 1 minute
  max: 120          // 120 requests per IP per window
});
app.use(limiter);

// 4) Attach io to requests (so controllers can emit)
app.use((req, _res, next) => {
  req.io = io;
  next();
});

// 5) Swagger (AFTER app is created)
try {
  const __filename = fileURLToPath(import.meta.url);
  const __dirname = path.dirname(__filename);
  const swaggerPath = path.resolve(__dirname, "../swagger.json"); // repo root
  if (fs.existsSync(swaggerPath)) {
    const swaggerDoc = JSON.parse(fs.readFileSync(swaggerPath, "utf8"));
    app.use("/docs", swaggerUi.serve, swaggerUi.setup(swaggerDoc));
    console.log("📚 Swagger docs available at /docs");
  } else {
    console.log("ℹ️ swagger.json not found, skipping /docs");
  }
} catch (e) {
  console.log("⚠️ Swagger init skipped:", e.message);
}

// 6) Routes
app.use("/api/auth", authRoutes);
app.use("/api/polls", pollRoutes);
app.use("/api/votes", voteRoutes);

// 7) Socket.io
io.on("connection", (socket) => {
  socket.on("joinSession", (code) => socket.join(code));
});

// 8) Start server
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
