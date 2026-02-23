import jwt from "jsonwebtoken";
import crypto from "crypto";
import { env } from "../config/env.js";

export function generateJti() {
    return crypto.randomUUID();
}

export function signAccessToken({ userId, role }) {
    const payload = { role };
    const options = {
        subjetct: String(userId),
        issuer: env.JWT_ISSUER,
        audience: env.JWT_AUDIENCE,
        expiresIn: env.JWT_ACCESS_TTL,
        jwtid: generateJti(),
    };

    return jwt.sign(payload, env.JWT_ACCESS_SECRET, options);
};

export function signRefreshToken({ userId, tokenVersion = 0 }) {
    //tokenVersion sirve para invalidar sesiones masivamente (ej: cambio de password)
    const payload = { tokenVersion };
    const options = {
        subjetct: String(userId),
        issuer: env.JWT_ISSUER,
        audience: env.JWT_AUDIENCE,
        expiresIn: env.JWT_ACCESS_TTL,
        jwtid: generateJti(),
    };

    return jwt.sign(payload, env.JWT_ACCESS_SECRET, options);
};

export function verifyAccessToken(token) {
    return jwt.verify(token, env.JWT_ACCESS_SECRET, {
        issuer: env.JWT_ISSUER,
        audience: env.JWT_AUDIENCE,
    });
};

export function verifyRefreshToken(token) {
    return jwt.verify(token, env.JWT_ACCESS_SECRET, {
        issuer: env.JWT_ISSUER,
        audience: env.JWT_AUDIENCE,
    });
}
