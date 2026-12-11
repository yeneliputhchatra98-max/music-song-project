import { Router } from "express";
import { HistoryController } from "../controllers/history.controller";

const router = Router();

router.get("/recent", HistoryController.recent);
router.post("/:songId", HistoryController.record);

export default router;
