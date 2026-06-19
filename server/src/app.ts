import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import morgan from "morgan";
import rateLimit from "express-rate-limit";
import { env } from "./lib/env.js";
import { errorHandler, notFound } from "./middleware/error.js";
import { authRouter } from "./routes/auth.js";
import { entriesRouter } from "./routes/entries.js";
import { tagsRouter } from "./routes/tags.js";
import { profileRouter } from "./routes/profile.js";
import { insightsRouter } from "./routes/insights.js";
import { exportRouter } from "./routes/export.js";

export function createApp() {
  const app = express();

  app.set("trust proxy", 1);
  app.use(helmet());
  app.use(
    cors({
      origin: env.clientOrigin.split(",").map((o) => o.trim()),
      credentials: true,
    }),
  );
  app.use(express.json({ limit: "1mb" }));
  app.use(cookieParser());
  if (!env.isProd) app.use(morgan("dev"));

  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 50,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: "Too many attempts, please try again later" },
  });

  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", time: new Date().toISOString() });
  });

  app.use("/api/auth", authLimiter, authRouter);
  app.use("/api/entries", entriesRouter);
  app.use("/api/tags", tagsRouter);
  app.use("/api/profile", profileRouter);
  app.use("/api/insights", insightsRouter);
  app.use("/api/export", exportRouter);

  app.use("/api", notFound);
  app.use(errorHandler);

  return app;
}
