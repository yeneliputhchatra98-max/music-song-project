import { Router } from "express";
import albumRoutes from "./album.routes";
import artistRoutes from "./artist.routes";
import categoryRoutes from "./category.routes";
import favoriteRoutes from "./favorite.routes";
import historyRoutes from "./history.routes";
import playlistRoutes from "./playlist.routes";
import searchRoutes from "./search.routes";
import songRoutes from "./song.routes";
import streamRoutes from "./stream.routes";

const router = Router();

router.get("/health", (_req, res) => {
  res.json({ success: true, status: "ok", timestamp: new Date().toISOString() });
});

router.use("/categories", categoryRoutes);
router.use("/songs", songRoutes);
router.use("/stream", streamRoutes);
router.use("/albums", albumRoutes);
router.use("/artists", artistRoutes);
router.use("/playlists", playlistRoutes);
router.use("/favorites", favoriteRoutes);
router.use("/history", historyRoutes);
router.use("/search", searchRoutes);

export default router;
