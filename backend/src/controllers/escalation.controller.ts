import { Request, Response, NextFunction } from "express";
import * as escalationService from "../services/escalation.service";

export async function getEscalatedSessions(req: Request, res: Response, next: NextFunction) {
  try {
    const sessions = await escalationService.getEscalatedSessions();
    res.json(sessions);
  } catch (err) {
    next(err);
  }
}

export async function getEscalationDetail(req: Request, res: Response, next: NextFunction) {
  try {
    const { sessionId } = req.params;
    if (!sessionId) {
      res.status(400).json({ error: "Session ID is required" });
      return;
    }

    const detail = await escalationService.getEscalationDetail(sessionId);

    if (!detail.session) {
      res.status(404).json({ error: "Session not found" });
      return;
    }

    res.json(detail);
  } catch (err) {
    next(err);
  }
}

export async function grantConsent(req: Request, res: Response, next: NextFunction) {
  try {
    const { sessionId } = req.params;
    if (!sessionId) {
      res.status(400).json({ error: "Session ID is required" });
      return;
    }

    await escalationService.setChatHistoryShared(sessionId, true);
    res.json({ message: "Consent granted — chat history is now accessible" });
  } catch (err) {
    next(err);
  }
}

export async function getEscalationLog(req: Request, res: Response, next: NextFunction) {
  try {
    const { anonymousId } = req.params;
    if (!anonymousId) {
      res.status(400).json({ error: "Anonymous ID is required" });
      return;
    }

    const logs = await escalationService.getEscalationLog(anonymousId);
    res.json(logs);
  } catch (err) {
    next(err);
  }
}
