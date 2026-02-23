import express from "express";
import helmet from "helmet";
import cors from "cors";
import cookieParser from "cookie-parser";
import { env } from "./config/env.js";
import { requestId } from "./middlewares/requestId.js";
import { authRouter } from "./modules/auth/auth.routes.js";
import { healthRouter } from "./modules/health/health.routes.js";
import { logger } from "./shared/logger.js";

export const app = express();

app.use(requestId);

app.use((req, _res, next) => {
  logger.info({ requestId: req.requestId, method: req.method, url: req.url }, "request");
  next();
});

app.use(helmet());
app.use(cors({ origin: env.CORS_ORIGIN, credentials: true }));

app.use(express.json({ limit: "100kb" })); // limit para evitar payload gigante
app.use(cookieParser());

app.use("/api/auth", authRouter);
app.use("/api", healthRouter);

app.use((err, req, res, _next) => {
  logger.error({ requestId: req.requestId, err }, "unhandled_error");
  res.status(500).json({ error: "Internal Server Error", requestId: req.requestId });
});