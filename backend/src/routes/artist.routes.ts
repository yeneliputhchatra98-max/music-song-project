import { Router } from "express";
import { ArtistController } from "../controllers/artist.controller";

const router = Router();

router.get("/", ArtistController.list);
router.get("/:id", ArtistController.getById);

export default router;
