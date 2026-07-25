"use client";

import { useParams, useRouter } from "next/navigation";
import { useState, useEffect, useRef, useCallback } from "react";
import { api } from "@/lib/api";
import { createAuthSocket } from "@/lib/socket";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";

interface Message {
  id: string;
  sender: "listener" | "student";
  text: string;
  createdAt: string;
  flagged?: boolean;
}

interface SessionInfo {
  sessionId: string;
  status: "active" | "closed" | "escalated";
  startedAt: string;
  endedAt?: string;
  anonymousId: string;
}

export default function SessionView() {
  const params = useParams();
  const router = useRouter();
  const sessionId = params.id as string;

  const [messages, setMessages] = useState<Message[]>([]);
  const [session, setSession] = useState<SessionInfo | null>(null);
  const [input, setInput] = useState("");
  const [connected, setConnected] = useState(false);
  const socketRef = useRef<ReturnType<typeof createAuthSocket> | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const loadSession = useCallback(async () => {
    try {
      const [sessionRes, messagesRes] = await Promise.all([
        api.get<SessionInfo>(`/chat/sessions/${sessionId}`),
        api.get<Message[]>(`/chat/messages/${sessionId}`),
      ]);
      setSession(sessionRes);
      setMessages(messagesRes);
    } catch {
      // API may not be running
    }
  }, [sessionId]);

  useEffect(() => {
    loadSession();
  }, [loadSession]);

  // Socket.io connection
  useEffect(() => {
    const token = localStorage.getItem("cw_token");
    if (!token) return;

    const socket = createAuthSocket(token);
    socketRef.current = socket;

    socket.on("connect", () => {
      setConnected(true);
      socket.emit("join_session", { sessionId });
    });

    socket.on("disconnect", () => {
      setConnected(false);
    });

    socket.on("new_message", (data: Message) => {
      setMessages((prev) => [...prev, data]);
    });

    socket.on("session_ended", () => {
      setSession((prev) => (prev ? { ...prev, status: "closed" } : prev));
    });

    socket.on("session_escalated", () => {
      setSession((prev) => (prev ? { ...prev, status: "escalated" } : prev));
    });

    return () => {
      socket.disconnect();
    };
  }, [sessionId]);

  const handleSend = () => {
    if (!input.trim() || !socketRef.current) return;
    socketRef.current.emit("send_message", {
      sessionId,
      text: input.trim(),
    });
    setInput("");
  };

  const handleEndSession = async () => {
    try {
      await api.post(`/chat/end/${sessionId}`);
      setSession((prev) => (prev ? { ...prev, status: "closed" } : prev));
      socketRef.current?.emit("session_ended", { sessionId });
    } catch {
      // ignore
    }
  };

  const handleEscalate = async () => {
    try {
      await api.post(`/chat/escalate/${sessionId}`);
      setSession((prev) => (prev ? { ...prev, status: "escalated" } : prev));
      socketRef.current?.emit("session_escalated", { sessionId });
    } catch {
      // ignore
    }
  };

  const formatTime = (iso: string) => {
    return new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  const isActive = session?.status === "active";

  return (
    <div className="flex h-full flex-col">
      {/* Session Header */}
      <div className="flex items-center justify-between border-b border-teal-100 bg-white px-6 py-3">
        <div className="flex items-center gap-3">
          <h2 className="text-sm font-semibold text-dark-blue">Session</h2>
          <Badge tier={isActive ? "green" : session?.status === "escalated" ? "amber" : "default"}>
            {isActive ? "Active" : session?.status === "escalated" ? "Escalated" : "Ended"}
          </Badge>
          <span className="text-xs text-dark-blue-light/50">ID: {sessionId.slice(0, 8)}...</span>
          <span className="text-xs text-dark-blue-light/50">
            {session?.anonymousId}
          </span>
          {!connected && (
            <span className="flex items-center gap-1 text-xs text-tier-amber">
              <span className="h-1.5 w-1.5 rounded-full bg-tier-amber" />
              Reconnecting...
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {session?.startedAt && (
            <span className="text-xs text-dark-blue-light/40">
              {formatTime(session.startedAt)}
              {session.endedAt && ` - ${formatTime(session.endedAt)}`}
            </span>
          )}
          {isActive && (
            <>
              <Button
                variant="secondary"
                size="sm"
                onClick={handleEscalate}
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
                </svg>
                Flag & Escalate
              </Button>
              <Button variant="danger" size="sm" onClick={handleEndSession}>
                End Session
              </Button>
            </>
          )}
          {!isActive && (
            <Button variant="secondary" size="sm" onClick={() => router.push("/listener")}>
              Back to Dashboard
            </Button>
          )}
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-auto bg-warm-white p-6">
        <div className="mx-auto max-w-2xl space-y-3">
          {messages.length === 0 ? (
            <Card>
              <div className="flex flex-col items-center py-12 text-center">
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-teal-50 text-teal-400">
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zM3.75 20.105v-1.218a4.5 4.5 0 018.25-2.244 4.5 4.5 0 018.25 2.244v1.218M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <p className="text-sm text-dark-blue-light/50">
                  Messages will appear here. Start a conversation to support your peer.
                </p>
              </div>
            </Card>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.sender === "listener" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-xs rounded-xl px-4 py-2.5 text-sm ${
                    msg.sender === "listener"
                      ? "bg-teal-600 text-white"
                      : "bg-gray-100 text-dark-blue"
                  } ${msg.flagged ? "ring-2 ring-tier-red/40" : ""}`}
                >
                  <p>{msg.text}</p>
                  <div className="mt-1 flex items-center gap-2">
                    <p
                      className={`text-[10px] ${
                        msg.sender === "listener" ? "text-teal-200" : "text-gray-400"
                      }`}
                    >
                      {formatTime(msg.createdAt)}
                    </p>
                    {msg.flagged && (
                      <span className="text-[10px] font-medium text-tier-red">
                        flagged
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input Bar */}
      {isActive ? (
        <div className="border-t border-teal-100 bg-white px-6 py-3">
          <div className="mx-auto flex max-w-2xl items-center gap-3">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
              placeholder="Type your message..."
              className="flex-1 rounded-lg border border-teal-200 bg-warm-white px-4 py-2.5 text-sm text-dark-blue placeholder:text-gray-400 focus:border-teal-400 focus:outline-none focus:ring-2 focus:ring-teal-100"
            />
            <Button onClick={handleSend} disabled={!input.trim()}>
              Send
            </Button>
          </div>
        </div>
      ) : (
        <div className="border-t border-teal-100 bg-white px-6 py-3">
          <div className="mx-auto max-w-2xl text-center text-sm text-dark-blue-light/50">
            This session has ended.
          </div>
        </div>
      )}
    </div>
  );
}
