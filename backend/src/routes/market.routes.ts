import { Router } from "express";
import * as ctrl from "../controllers/market.controller";

const router = Router();

// IMPORTANT: register /metals before /:ticker to prevent Express matching "metals" as a ticker
router.get("/metals", ctrl.metals);
router.get("/quotes", ctrl.getMultipleQuotes);
router.get("/:ticker", ctrl.getSingleQuote);

export default router;
