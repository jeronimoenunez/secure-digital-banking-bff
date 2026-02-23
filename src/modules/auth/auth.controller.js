import { loginSchema } from "./auth.schemas.js";
import { login, refreshSession, logout } from "./auth.service.js";

export function postLogin(req, res) {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid body", details: parsed.error.flatten() });

  const result = login(parsed.data);
  if (!result) return res.status(401).json({ error: "Invalid credentials" });

  return res.status(200).json(result);
}

export function postRefresh(req, res) {
  // MVP simple: refresh token en body
  const refreshToken = req.body?.refreshToken;
  if (!refreshToken) return res.status(400).json({ error: "Missing refreshToken" });

  const result = refreshSession(refreshToken);
  if (!result) return res.status(401).json({ error: "Invalid refresh token" });

  return res.status(200).json(result);
}

export function postLogout(req, res) {
  const userId = req.user?.id;
  if (!userId) return res.status(401).json({ error: "Unauthenticated" });

  logout(userId);
  return res.status(204).send();
}