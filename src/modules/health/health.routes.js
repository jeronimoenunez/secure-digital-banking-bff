// src/modules/health/health.routes.js
import { Router } from "express";
import { requireAuth, requireRole } from "../../middlewares/auth.js";

export const healthRouter = Router();

healthRouter.get("/health", (req, res) => res.json({ ok: true }));

healthRouter.get("/me", requireAuth, (req, res) => {
  res.json({ user: req.user });
});

healthRouter.get("/admin/metrics", requireAuth, requireRole("admin"), (req, res) => {
  res.json({ metrics: { uptime: process.uptime() } });
});