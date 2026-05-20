import { Router } from "express";
import * as ctrl from "../controllers/news.controller";

const router = Router();

router.get("/market", ctrl.marketNews);
router.get("/ticker/:ticker", ctrl.newsByTicker);

export default router;
