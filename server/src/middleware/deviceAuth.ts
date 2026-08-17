import { prisma } from "../db";
import { asyncHandler } from "../lib/asyncHandler";

export const deviceAuth = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization;
  const token = header?.startsWith("Bearer ") ? header.slice(7) : undefined;
  if (!token) {
    res.status(401).json({ error: "Missing device token" });
    return;
  }

  const device = await prisma.device.findUnique({ where: { token } });
  if (!device) {
    res.status(401).json({ error: "Invalid device token" });
    return;
  }

  req.deviceId = device.id;
  next();
});
