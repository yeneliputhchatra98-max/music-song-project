import { Router } from "express";
import { SongController } from "../controllers/song.controller";
import { uploadMedia } from "../middlewares/upload.middleware";

const router = Router();

router.get("/", SongController.list);
router.get("/:id", SongController.getById);
router.post(
  "/",
  uploadMedia.fields([
    { name: "audio", maxCount: 1 },
    { name: "cover", maxCount: 1 },
  ]),
  SongController.create
);
router.patch("/:id", uploadMedia.single("cover"), SongController.update);
router.delete("/:id", SongController.remove);

export default router;
