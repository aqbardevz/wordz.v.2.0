import cors from "cors";
import express, {
  type NextFunction,
  type Request,
  type Response,
} from "express";
import { authRouter } from "./routes/auth";
import { catalogRouter } from "./routes/catalog";
import { srsRouter } from "./routes/srs";
import { deviceAuth } from "./middleware/deviceAuth";

const app = express();

app.use(cors({ origin: process.env.CORS_ORIGIN ?? "http://localhost:3000" }));
app.use(express.json());

app.use("/api/auth", authRouter);
app.use("/api", catalogRouter);
app.use("/api/srs", deviceAuth, srsRouter);

app.use((_req, res) => {
  res.status(404).json({ error: "Not found" });
});

app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
});

const port = Number(process.env.PORT ?? 4000);
app.listen(port, () => {
  console.log(`3000wordz API listening on http://localhost:${port}`);
});
