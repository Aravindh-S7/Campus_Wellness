import { Router } from "express";
import * as triageController from "../controllers/triage.controller";
import { authenticate } from "../middleware/auth";

const router = Router();

router.post("/scan", authenticate, triageController.scanMessage);
router.get("/tier", authenticate, triageController.getCurrentTier);
router.post("/escalate", authenticate, triageController.escalateTier);

export default router;
