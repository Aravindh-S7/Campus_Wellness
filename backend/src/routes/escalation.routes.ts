import { Router } from "express";
import { authenticate } from "../middleware/auth";
import * as escalationController from "../controllers/escalation.controller";

const router = Router();

// All escalation routes require authentication
router.use(authenticate);

// List escalated sessions with tier info
router.get("/escalated-sessions", escalationController.getEscalatedSessions);

// Get full escalation detail for a session
router.get("/detail/:sessionId", escalationController.getEscalationDetail);

// Student grants consent to share chat history
router.post("/consent/:sessionId", escalationController.grantConsent);

// Get escalation history for a student
router.get("/log/:anonymousId", escalationController.getEscalationLog);

export default router;
