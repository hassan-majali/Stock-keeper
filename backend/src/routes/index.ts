import { Router } from "express";
import watchlistRoutes from "./watchlist.routes";
import portfolioRoutes from "./portfolio.routes";
import marketRoutes from "./market.routes";
import newsRoutes from "./news.routes";
import aiRoutes from "./ai.routes";
import dashboardRoutes from "./dashboard.routes";

const router = Router();

router.use("/watchlist", watchlistRoutes);
router.use("/portfolio", portfolioRoutes);
router.use("/market", marketRoutes);
router.use("/news", newsRoutes);
router.use("/ai", aiRoutes);
router.use("/dashboard", dashboardRoutes);

export default router;
