import { Router } from "express";
import * as ctrl from "../controllers/ai.controller";

const router = Router();

router.post("/analysis", ctrl.analysis);
router.post("/search", ctrl.search);

export default router;
