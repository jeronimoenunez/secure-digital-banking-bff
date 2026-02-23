import crypto from "node:crypto";
import { signAccessToken, signRefreshToken, verifyRefreshToken } from "../../shared/jwt.js";

//MVP in-memory store. Luego:DB (tabla refresh_tokens)
const refreshStore = new Map();
//key: userId -> { refreshTokenHash, tokenVersion }

function sha256(input) {
  return crypto.createHash("sha256").update(input).digest("hex");
}

// Usuario mock (luego DB)
const mockUser = {
    id: "1",
    email: "demo@bank.com",
    //JAMAS guarddar password plano. Esto solamente es para la demo.
    password: "Password123!",
    role: "customer",
    tokenVersion: 0,
};

export function login({ email, password }) {
    if (email !== mockUser.email || password !== mockUser.password) {
        return null;
    }

    const accessToken = signAccessToken({ userId: mockUser.id, role: mockUser.role });
    const refreshToken = signRefreshToken({ userId: mockUser.id, tokenVersion: mockUser.tokenVersion });

    refreshStore.set(mockUser.id, {
        refreshTokenHash: sha256(refreshToken),
        tokenVersion: mockUser.tokenVersion,
    });

    return { accessToken, refreshToken, user: { id: mockUser.id, email: mockUser.email, role: mockUser.role } };
}

export function refreshSession(refreshToken) {
  const decoded = verifyRefreshToken(refreshToken);
  const userId = decoded.sub;

  const record = refreshStore.get(userId);
  if (!record) return null;

  // Validación contra token robado/reusado
  if (sha256(refreshToken) !== record.refreshTokenHash) return null;

  // tokenVersion mismatch => sesión invalidada globalmente
  if (decoded.tokenVersion !== record.tokenVersion) return null;

  // Rotación: emitimos un refresh nuevo y reemplazamos el hash guardado
  const newAccessToken = signAccessToken({ userId, role: mockUser.role });
  const newRefreshToken = signRefreshToken({ userId, tokenVersion: record.tokenVersion });

  refreshStore.set(userId, {
    refreshTokenHash: sha256(newRefreshToken),
    tokenVersion: record.tokenVersion,
  });

  return { accessToken: newAccessToken, refreshToken: newRefreshToken };
}

export function logout(userId) {
  refreshStore.delete(userId);
  return true;
}
