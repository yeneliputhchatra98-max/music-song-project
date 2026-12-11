import { Router } from "express";
import { StreamController } from "../controllers/stream.controller";

const router = Router();

router.get("/:songId", StreamController.streamSong);

export default router;
