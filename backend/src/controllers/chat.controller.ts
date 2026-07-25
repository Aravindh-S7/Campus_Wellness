import { Request, Response } from "express";
import * as chatService from "../services/chat.service";

export async function requestSession(req: Request, res: Response): Promise<void> {
  try {
    const anonymousId = req.anonymous_id!;
    const { session, queuedCallback } = await chatService.createSession(anonymousId);

    if (queuedCallback) {
      res.status(202).json({
        message: "No listeners available. You have been queued for a callback.",
        queuedCallback: true,
      });
      return;
    }

    res.status(201).json({
      session,
      queuedCallback: false,
    });
  } catch (err) {
    console.error("[Chat] requestSession error:", err);
    res.status(500).json({ error: "Failed to create chat session" });
  }
}

export async function acceptSession(req: Request, res: Response): Promise<void> {
  try {
    const sessionId = req.params.sessionId as string;
    const listenerId = req.anonymous_id!;

    const session = await chatService.acceptSession(sessionId, listenerId);
    if (!session) {
      res.status(404).json({ error: "Session not found or already has a listener" });
      return;
    }

    res.json({ session });
  } catch (err) {
    console.error("[Chat] acceptSession error:", err);
    res.status(500).json({ error: "Failed to accept session" });
  }
}

export async function endSession(req: Request, res: Response): Promise<void> {
  try {
    const sessionId = req.params.sessionId as string;
    const { status } = req.body;

    await chatService.endSession(sessionId, status || "closed");
    res.json({ message: "Session ended" });
  } catch (err) {
    console.error("[Chat] endSession error:", err);
    res.status(500).json({ error: "Failed to end session" });
  }
}

export async function getMessages(req: Request, res: Response): Promise<void> {
  try {
    const sessionId = req.params.sessionId as string;

    const participant = await chatService.isSessionParticipant(sessionId, req.anonymous_id!);
    if (!participant) {
      res.status(403).json({ error: "Not a participant of this session" });
      return;
    }

    const messages = await chatService.getSessionMessages(sessionId);
    res.json({ messages });
  } catch (err) {
    console.error("[Chat] getMessages error:", err);
    res.status(500).json({ error: "Failed to fetch messages" });
  }
}

export async function submitFeedback(req: Request, res: Response): Promise<void> {
  try {
    const sessionId = req.params.sessionId as string;
    const { rating, was_helpful } = req.body;

    const feedback = await chatService.submitFeedback(sessionId, rating, was_helpful);
    res.status(201).json({ feedback });
  } catch (err) {
    console.error("[Chat] submitFeedback error:", err);
    res.status(500).json({ error: "Failed to submit feedback" });
  }
}

export async function getMySessions(req: Request, res: Response): Promise<void> {
  try {
    const sessions = await chatService.getSessionsForStudent(req.anonymous_id!);
    res.json({ sessions });
  } catch (err) {
    console.error("[Chat] getMySessions error:", err);
    res.status(500).json({ error: "Failed to fetch sessions" });
  }
}

export async function getListenerSessions(req: Request, res: Response): Promise<void> {
  try {
    const sessions = await chatService.getSessionHistory(req.anonymous_id!);
    res.json({ sessions });
  } catch (err) {
    console.error("[Chat] getListenerSessions error:", err);
    res.status(500).json({ error: "Failed to fetch sessions" });
  }
}

export async function getListenerActiveSessions(req: Request, res: Response): Promise<void> {
  try {
    const sessions = await chatService.getActiveSessionsForListener(req.anonymous_id!);
    res.json({ sessions });
  } catch (err) {
    console.error("[Chat] getListenerActiveSessions error:", err);
    res.status(500).json({ error: "Failed to fetch active sessions" });
  }
}

export async function getListenerStats(req: Request, res: Response): Promise<void> {
  try {
    const stats = await chatService.getListenerStats(req.anonymous_id!);
    if (!stats) {
      res.status(404).json({ error: "Listener not found" });
      return;
    }
    res.json({ stats });
  } catch (err) {
    console.error("[Chat] getListenerStats error:", err);
    res.status(500).json({ error: "Failed to fetch listener stats" });
  }
}

export async function setListenerOnline(req: Request, res: Response): Promise<void> {
  try {
    const { isOnline } = req.body;
    await chatService.setListenerOnline(req.anonymous_id!, isOnline);
    res.json({ message: `Listener is now ${isOnline ? "online" : "offline"}` });
  } catch (err) {
    console.error("[Chat] setListenerOnline error:", err);
    res.status(500).json({ error: "Failed to update listener status" });
  }
}

export async function escalateSession(req: Request, res: Response): Promise<void> {
  try {
    const sessionId = req.params.sessionId as string;
    await chatService.endSession(sessionId, "escalated");
    res.json({ message: "Session escalated" });
  } catch (err) {
    console.error("[Chat] escalateSession error:", err);
    res.status(500).json({ error: "Failed to escalate session" });
  }
}
