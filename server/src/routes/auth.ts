import { randomUUID } from "node:crypto";
import { Router } from "express";
import { prisma } from "../db";
import { asyncHandler } from "../lib/asyncHandler";

export const authRouter = Router();

authRouter.post(
  "/device",
  asyncHandler(async (_req, res) => {
    const device = await prisma.device.create({
      data: { token: randomUUID() },
    });
    res.status(201).json({ token: device.token });
  }),
);
