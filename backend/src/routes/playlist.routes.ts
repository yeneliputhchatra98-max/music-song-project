import { Router } from "express";
import {
  PlaylistController,
  createPlaylistSchema,
  updatePlaylistSchema,
} from "../controllers/playlist.controller";
import { validateBody } from "../middlewares/validate.middleware";

const router = Router();

router.get("/", PlaylistController.list);
router.get("/:id", PlaylistController.getById);
router.post("/", validateBody(createPlaylistSchema), PlaylistController.create);
router.patch(
  "/:id",
  validateBody(updatePlaylistSchema),
  PlaylistController.update
);
router.delete("/:id", PlaylistController.remove);
router.post("/:id/songs/:songId", PlaylistController.addSong);
router.delete("/:id/songs/:songId", PlaylistController.removeSong);

export default router;
