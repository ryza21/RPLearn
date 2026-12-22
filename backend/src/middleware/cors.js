import cors from "cors";
import { env } from "../config/env.js";

const normalizeOrigin = (url) => (url ? url.replace(/\/+$/, "").trim() : "");

const allowedOrigins = [
  normalizeOrigin(env.FRONTEND_URL),
  "https://rp-learn.vercel.app",
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "http://localhost:5174",
  "http://localhost:3000",
].filter(Boolean);

export const corsMiddleware = cors({
  origin: (origin, callback) => {
    // Izinkan permintaan tanpa origin (seperti curl, mobile apps, atau server-to-server)
    if (!origin || allowedOrigins.includes(normalizeOrigin(origin))) {
      return callback(null, true);
    }
    return callback(new Error(`CORS blocked for origin: ${origin}`), false);
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
});
