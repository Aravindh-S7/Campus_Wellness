import { Router } from "express";
import * as checkinController from "../controllers/checkin.controller";
import { authenticate } from "../middleware/auth";

const router = Router();

router.get("/questions", authenticate, checkinController.getQuestionSet);
router.post("/", authenticate, checkinController.submitCheckIn);
router.get("/history", authenticate, checkinController.getHistory);

export default router;
