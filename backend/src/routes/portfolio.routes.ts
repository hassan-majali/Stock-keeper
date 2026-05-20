import { Router } from "express";
import * as ctrl from "../controllers/portfolio.controller";

const router = Router();

router.get("/pnl", ctrl.getPortfolioPnl);
router.get("/stocks", ctrl.listStocks);
router.post("/stocks", ctrl.addStock);
router.put("/stocks/:id", ctrl.updateStock);
router.delete("/stocks/:id", ctrl.removeStock);
router.get("/precious", ctrl.listPrecious);
router.post("/precious", ctrl.addPrecious);
router.put("/precious/:id", ctrl.updatePrecious);
router.delete("/precious/:id", ctrl.removePrecious);

export default router;
