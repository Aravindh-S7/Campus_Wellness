import { Server, Socket } from "socket.io";
import jwt from "jsonwebtoken";
import { config } from "../config/env";
import { JwtPayload } from "../types";
import * as chatService from "../services/chat.service";

interface AuthenticatedSocket extends Socket {
  data: {
    anonymousId?: string;
    isListener?: boolean;
  };
}

export function setupSocketHandlers(io: Server): void {
  // Weekly session count reset every 7 days
  setInterval(() => {
    chatService.resetWeeklySessionCounts().catch((err) => {
      console.error("[Socket] Failed to reset weekly session counts:", err);
    });
  }, 7 * 24 * 60 * 60 * 1000);

  io.use((socket: AuthenticatedSocket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) {
      return next(new Error("Authentication required"));
    }

    try {
      const payload = jwt.verify(token, config.jwtSecret) as JwtPayload;
      socket.data.anonymousId = payload.anonymous_id;
      next();
    } catch {
      next(new Error("Invalid or expired token"));
    }
  });

  io.on("connection", async (socket: AuthenticatedSocket) => {
    const anonymousId = socket.data.anonymousId!;
    console.log(`[Socket] Authenticated client connected: ${socket.id} (${anonymousId})`);

    // Check if this user is a listener
    socket.data.isListener = await chatService.isListener(anonymousId);

    socket.on("join_session", async (data: { sessionId: string }) => {
      const { sessionId } = data;
      const participant = await chatService.isSessionParticipant(sessionId, anonymousId);
      if (!participant) {
        socket.emit("error", { message: "Not a participant of this session" });
        return;
      }

      socket.join(`session:${sessionId}`);
      socket.emit("session_joined", { sessionId });
    });

    socket.on("send_message", async (data: { sessionId: string; content: string }) => {
      const { sessionId, content } = data;

      if (!content || !content.trim()) {
        socket.emit("error", { message: "Message content cannot be empty" });
        return;
      }

      const participant = await chatService.isSessionParticipant(sessionId, anonymousId);
      if (!participant) {
        socket.emit("error", { message: "Not a participant of this session" });
        return;
      }

      try {
        const message = await chatService.saveMessage(sessionId, anonymousId, content);
        io.to(`session:${sessionId}`).emit("new_message", { message });
      } catch (err) {
        console.error("[Socket] Failed to save message:", err);
        socket.emit("error", { message: "Failed to send message" });
      }
    });

    socket.on("typing", (data: { sessionId: string }) => {
      socket.to(`session:${data.sessionId}`).emit("typing", {
        anonymousId,
        sessionId: data.sessionId,
      });
    });

    socket.on("listener_online", async (data: { isOnline: boolean }) => {
      if (!socket.data.isListener) {
        socket.emit("error", { message: "Only listeners can toggle online status" });
        return;
      }

      await chatService.setListenerOnline(anonymousId, data.isOnline);
      socket.emit("online_status_updated", { isOnline: data.isOnline });
    });

    socket.on("request_session", async () => {
      try {
        const { session, queuedCallback } = await chatService.createSession(anonymousId);

        if (queuedCallback) {
          socket.emit("session_queued", { message: "No listeners available. Please wait." });
          return;
        }

        socket.emit("session_matched", { sessionId: session!.id });

        // Notify the matched listener
        if (session!.listener_anonymous_id) {
          io.emit("incoming_session", {
            sessionId: session!.id,
            studentAnonymousId: anonymousId,
          });
        }
      } catch (err) {
        console.error("[Socket] Failed to create session:", err);
        socket.emit("error", { message: "Failed to request session" });
      }
    });

    socket.on("session_ended", async (data: { sessionId: string }) => {
      const participant = await chatService.isSessionParticipant(data.sessionId, anonymousId);
      if (!participant) {
        socket.emit("error", { message: "Not a participant of this session" });
        return;
      }

      await chatService.endSession(data.sessionId, "closed");
      io.to(`session:${data.sessionId}`).emit("session_ended", { sessionId: data.sessionId });
    });

    socket.on("flag_session", async (data: { sessionId: string }) => {
      const participant = await chatService.isSessionParticipant(data.sessionId, anonymousId);
      if (!participant) {
        socket.emit("error", { message: "Not a participant of this session" });
        return;
      }

      await chatService.endSession(data.sessionId, "escalated");
      io.to(`session:${data.sessionId}`).emit("session_escalated", { sessionId: data.sessionId });
    });

    socket.on("disconnect", async () => {
      if (socket.data.isListener) {
        await chatService.setListenerOnline(anonymousId, false);
      }
      console.log(`[Socket] Client disconnected: ${socket.id} (${anonymousId})`);
    });
  });
}
