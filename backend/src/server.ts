import "dotenv/config";
import express from "express";
import cors from "cors";
import swaggerUi from "swagger-ui-express";
import authRoutes from "./routes/auth";
import notesRoutes from "./routes/notes";
import { openApiSpec } from "./openapi";
import { connectDb } from "./db/connection";

const app = express();
const PORT = process.env.PORT ? Number(process.env.PORT) : 4000;

// CORS - Allow all origins for development
app.use(cors({
  origin: '*',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Bypass-Tunnel-Reminder'],
  exposedHeaders: ['*'],
}));

// Localtunnel bypass header
app.use((req, res, next) => {
  res.setHeader('Bypass-Tunnel-Reminder', 'true');
  next();
});

app.use(express.json({ limit: "2mb" }));

// Debug logging
app.use((req, res, next) => {
  console.log(`📥 ${req.method} ${req.path} from ${req.ip}`);
  next();
});

app.get("/health", (_req, res) => {
  res.status(200).json({ status: "ok" });
});

app.get("/api-docs.json", (_req, res) => {
  res.status(200).json(openApiSpec);
});

app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(openApiSpec));

import aiRoutes from "./routes/ai";

// ... existing imports ...

app.use("/api/auth", authRoutes);
app.use("/api/notes", notesRoutes);
app.use("/api/ai", aiRoutes);

app.use((_req, res) => {
  res.status(404).json({ error: "Not found" });
});

app.listen(PORT, "0.0.0.0", async () => {
  try {
    await connectDb();
    console.log("✅ MongoDB connected successfully");
    console.log(`🚀 Backend running on http://0.0.0.0:${PORT}`);
    console.log(`📱 Mobile access: http://192.168.0.105:${PORT}`);
  } catch (error) {
    console.error("❌ Failed to connect to MongoDB:", error);
    process.exit(1);
  }
});
