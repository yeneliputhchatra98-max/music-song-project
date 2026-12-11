import { Router } from "express";
import { FavoriteController } from "../controllers/favorite.controller";

const router = Router();

router.get("/", FavoriteController.list);
router.post("/:songId/toggle", FavoriteController.toggle);

export default router;
