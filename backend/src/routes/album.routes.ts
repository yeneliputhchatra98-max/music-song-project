import { Router } from "express";
import { AlbumController } from "../controllers/album.controller";

const router = Router();

router.get("/", AlbumController.list);
router.get("/:id", AlbumController.getById);

export default router;
