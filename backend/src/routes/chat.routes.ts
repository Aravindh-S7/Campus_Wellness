import { Router } from "express";
import { authenticate } from "../middleware/auth";
import {
  requestSession,
  acceptSession,
  endSession,
  getMessages,
  submitFeedback,
  getMySessions,
  getListenerSessions,
  getListenerActiveSessions,
  getListenerStats,
  setListenerOnline,
  escalateSession,
} from "../controllers/chat.controller";

const router = Router();

router.use(authenticate);

// Student routes
router.post("/request", requestSession);
router.get("/my-sessions", getMySessions);

// Session routes (shared)
router.post("/end/:sessionId", endSession);
router.get("/messages/:sessionId", getMessages);
router.post("/feedback/:sessionId", submitFeedback);

// Listener routes
router.post("/accept/:sessionId", acceptSession);
router.get("/listener/sessions", getListenerSessions);
router.get("/listener/active", getListenerActiveSessions);
router.get("/listener/stats", getListenerStats);
router.post("/listener/online", setListenerOnline);
router.post("/escalate/:sessionId", escalateSession);

export default router;
