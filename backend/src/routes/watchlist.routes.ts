import { Router } from "express";
import * as ctrl from "../controllers/watchlist.controller";

const router = Router();

router.get("/", ctrl.listWatchlist);
router.post("/", ctrl.addToWatchlist);
router.delete("/:ticker", ctrl.removeFromWatchlist);

export default router;
