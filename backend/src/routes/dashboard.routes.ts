import { Router } from "express";
import * as ctrl from "../controllers/dashboard.controller";

const router = Router();

router.get("/", ctrl.summary);

export default router;
