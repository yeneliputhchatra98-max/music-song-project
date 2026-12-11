import cors from "cors";
import express from "express";
import helmet from "helmet";
import morgan from "morgan";
import { env } from "./config/env";
import { STORAGE_PATHS, ensureStorageDirectories } from "./config/storage";
import {
  errorMiddleware,
  notFoundMiddleware,
} from "./middlewares/error.middleware";
import apiRoutes from "./routes";

ensureStorageDirectories();

const app = express();

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);
app.use(
  cors({
    origin:
      env.NODE_ENV === "development"
        ? true
        : env.CORS_ORIGIN.split(",").map((o) => o.trim()),
    credentials: true,
  })
);
app.use(morgan(env.NODE_ENV === "production" ? "combined" : "dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static media files (covers, artist avatars, audio)
app.use("/storage", express.static(STORAGE_PATHS.root));

// API routes
app.use("/api", apiRoutes);

// 404 & Error handlers
app.use(notFoundMiddleware);
app.use(errorMiddleware);

export default app;
