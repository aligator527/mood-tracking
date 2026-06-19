import { Router } from "express";
import { z } from "zod";
import jwt from "jsonwebtoken";
import speakeasy from "speakeasy";
import QRCode from "qrcode";
import { prisma } from "../lib/prisma.js";
import { env } from "../lib/env.js";
import {
  clearAuthCookie,
  hashPassword,
  setAuthCookie,
  signToken,
  verifyPassword,
} from "../lib/auth.js";
import { requireAuth } from "../middleware/auth.js";
import { ApiError, asyncHandler } from "../middleware/error.js";

export const authRouter = Router();

const publicUser = (u: {
  id: string;
  email: string;
  name: string;
  onboarded: boolean;
  totpEnabled: boolean;
  goals: string[];
  reminderFrequency: string;
  reminderTime: string;
  preferredScale: number;
  weeklyDigest: boolean;
}) => ({
  id: u.id,
  email: u.email,
  name: u.name,
  onboarded: u.onboarded,
  mfaEnabled: u.totpEnabled,
  goals: u.goals,
  reminderFrequency: u.reminderFrequency,
  reminderTime: u.reminderTime,
  preferredScale: u.preferredScale,
  weeklyDigest: u.weeklyDigest,
});

const registerSchema = z.object({
  name: z.string().min(1).max(80),
  email: z.string().email().toLowerCase(),
  password: z.string().min(8).max(128),
});

authRouter.post(
  "/register",
  asyncHandler(async (req, res) => {
    const { name, email, password } = registerSchema.parse(req.body);
    const passwordHash = await hashPassword(password);
    const user = await prisma.user.create({
      data: { name, email, passwordHash },
    });
    const token = signToken({ sub: user.id, email: user.email });
    setAuthCookie(res, token);
    res.status(201).json({ user: publicUser(user), token });
  }),
);

const loginSchema = z.object({
  email: z.string().email().toLowerCase(),
  password: z.string().min(1),
});

authRouter.post(
  "/login",
  asyncHandler(async (req, res) => {
    const { email, password } = loginSchema.parse(req.body);
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !(await verifyPassword(password, user.passwordHash))) {
      throw new ApiError(401, "Invalid email or password");
    }

    if (user.totpEnabled) {
      // Issue a short-lived challenge token; the real session is granted after MFA.
      const mfaToken = jwt.sign({ sub: user.id, mfa: true }, env.jwtSecret, { expiresIn: "5m" });
      res.json({ mfaRequired: true, mfaToken });
      return;
    }

    const token = signToken({ sub: user.id, email: user.email });
    setAuthCookie(res, token);
    res.json({ user: publicUser(user), token });
  }),
);

const mfaLoginSchema = z.object({
  mfaToken: z.string(),
  code: z.string().min(6).max(8),
});

authRouter.post(
  "/login/mfa",
  asyncHandler(async (req, res) => {
    const { mfaToken, code } = mfaLoginSchema.parse(req.body);
    let payload: { sub: string; mfa?: boolean };
    try {
      payload = jwt.verify(mfaToken, env.jwtSecret) as { sub: string; mfa?: boolean };
    } catch {
      throw new ApiError(401, "MFA challenge expired, please log in again");
    }
    if (!payload.mfa) throw new ApiError(400, "Invalid MFA challenge");

    const user = await prisma.user.findUnique({ where: { id: payload.sub } });
    if (!user || !user.totpSecret) throw new ApiError(401, "MFA is not configured");

    const valid = speakeasy.totp.verify({
      secret: user.totpSecret,
      encoding: "base32",
      token: code,
      window: 1,
    });
    if (!valid) throw new ApiError(401, "Invalid authentication code");

    const token = signToken({ sub: user.id, email: user.email });
    setAuthCookie(res, token);
    res.json({ user: publicUser(user), token });
  }),
);

authRouter.post(
  "/logout",
  asyncHandler(async (_req, res) => {
    clearAuthCookie(res);
    res.json({ ok: true });
  }),
);

authRouter.get(
  "/me",
  requireAuth,
  asyncHandler(async (req, res) => {
    const user = await prisma.user.findUnique({ where: { id: req.userId } });
    if (!user) throw new ApiError(404, "User not found");
    res.json({ user: publicUser(user) });
  }),
);

// --- MFA management (authenticated) ---

authRouter.post(
  "/mfa/setup",
  requireAuth,
  asyncHandler(async (req, res) => {
    const user = await prisma.user.findUnique({ where: { id: req.userId } });
    if (!user) throw new ApiError(404, "User not found");

    const secret = speakeasy.generateSecret({
      name: `Aura Mood (${user.email})`,
      issuer: "Aura Mood",
    });
    // Persist the pending secret but keep MFA disabled until verified.
    await prisma.user.update({
      where: { id: user.id },
      data: { totpSecret: secret.base32 },
    });
    const qr = await QRCode.toDataURL(secret.otpauth_url ?? "");
    res.json({ secret: secret.base32, otpauthUrl: secret.otpauth_url, qr });
  }),
);

const mfaCodeSchema = z.object({ code: z.string().min(6).max(8) });

authRouter.post(
  "/mfa/enable",
  requireAuth,
  asyncHandler(async (req, res) => {
    const { code } = mfaCodeSchema.parse(req.body);
    const user = await prisma.user.findUnique({ where: { id: req.userId } });
    if (!user || !user.totpSecret) throw new ApiError(400, "Start MFA setup first");

    const valid = speakeasy.totp.verify({
      secret: user.totpSecret,
      encoding: "base32",
      token: code,
      window: 1,
    });
    if (!valid) throw new ApiError(401, "Invalid authentication code");

    const updated = await prisma.user.update({
      where: { id: user.id },
      data: { totpEnabled: true },
    });
    res.json({ user: publicUser(updated) });
  }),
);

authRouter.post(
  "/mfa/disable",
  requireAuth,
  asyncHandler(async (req, res) => {
    const user = await prisma.user.findUnique({ where: { id: req.userId } });
    if (!user) throw new ApiError(404, "User not found");
    const updated = await prisma.user.update({
      where: { id: user.id },
      data: { totpEnabled: false, totpSecret: null },
    });
    res.json({ user: publicUser(updated) });
  }),
);
