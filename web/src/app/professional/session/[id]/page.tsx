"use client";

import { useParams, useRouter } from "next/navigation";
import { useState, useEffect, useCallback } from "react";
import { api } from "@/lib/api";
import { Card, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

interface TierEvent {
  tier: "red" | "amber";
  tierReasoning: {
    rule_matched?: string;
    score_breakdown?: Record<string, number>;
  };
  source: string;
  escalatedAt: string;
}

interface ChatMessage {
  id: string;
  sender: "student" | "listener";
  text: string;
  createdAt: string;
  flagged?: boolean;
}

interface EscalationLogEntry {
  action: string;
  timestamp: string;
  performedBy?: string;
  notes?: string;
}

interface SessionData {
  sessionId: string;
  status: string;
  startedAt: string;
  endedAt?: string;
  studentAnonymousId: string;
  listenerAnonymousId?: string;
  chatHistoryShared: boolean;
}

interface EscalationDetail {
  session: SessionData;
  tierEvent: TierEvent;
  messages: ChatMessage[];
  escalationLog: EscalationLogEntry[];
}

export default function EscalationSessionView() {
  const params = useParams();
  const router = useRouter();
  const sessionId = params.id as string;

  const [detail, setDetail] = useState<EscalationDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [notes, setNotes] = useState("");
  const [reviewing, setReviewing] = useState(false);
  const [reviewed, setReviewed] = useState(false);

  const fetchDetail = useCallback(async () => {
    try {
      const data = await api.get<EscalationDetail>(`/escalation/detail/${sessionId}`);
      setDetail(data);
    } catch {
      // API may not be running
    } finally {
      setLoading(false);
    }
  }, [sessionId]);

  useEffect(() => {
    fetchDetail();
  }, [fetchDetail]);

  const handleMarkReviewed = async () => {
    setReviewing(true);
    try {
      await api.post(`/escalation/review/${sessionId}`, { notes: notes.trim() || undefined });
      setReviewed(true);
    } catch {
      // ignore
    } finally {
      setReviewing(false);
    }
  };

  const formatDuration = (startedAt: string, endedAt?: string) => {
    const start = new Date(startedAt).getTime();
    const end = endedAt ? new Date(endedAt).getTime() : Date.now();
    const diffMs = end - start;
    const mins = Math.floor(diffMs / 60000);
    const secs = Math.floor((diffMs % 60000) / 1000);
    if (mins > 60) {
      const hrs = Math.floor(mins / 60);
      return `${hrs}h ${mins % 60}m`;
    }
    return `${mins}m ${secs}s`;
  };

  const formatTime = (iso: string) => {
    return new Date(iso).toLocaleString(undefined, {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatMessageTime = (iso: string) => {
    return new Date(iso).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-6 py-8">
        <div className="flex items-center justify-center py-16">
          <p className="text-sm text-dark-blue-light/50">Loading session details...</p>
        </div>
      </div>
    );
  }

  if (!detail) {
    return (
      <div className="mx-auto max-w-5xl px-6 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-dark-blue">Session Not Found</h1>
          <p className="mt-1 text-sm text-dark-blue-light/60">
            The escalated session could not be loaded.
          </p>
        </div>
        <Button variant="secondary" onClick={() => router.push("/professional")}>
          Back to Intake
        </Button>
      </div>
    );
  }

  const { session, tierEvent, messages, escalationLog } = detail;
  const consented = session.chatHistoryShared;

  return (
    <div className="mx-auto max-w-5xl px-6 py-8">
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.push("/professional")}
            className="text-dark-blue-light/50 transition-colors hover:text-dark-blue"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
            </svg>
          </button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold text-dark-blue">Escalation Session</h1>
              <Badge tier={tierEvent.tier}>
                {tierEvent.tier === "red" ? "Red" : "Amber"}
              </Badge>
            </div>
            <p className="mt-1 font-mono text-xs text-dark-blue-light/60">{session.sessionId}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-dark-blue-light/50">
            Escalated {formatTime(tierEvent.escalatedAt)}
          </span>
          <Badge tier={session.status === "reviewed" ? "green" : "amber"}>
            {session.status === "reviewed" ? "Reviewed" : "Pending Review"}
          </Badge>
        </div>
      </div>

      {/* Consent Banner */}
      <Card className={`mb-6 ${consented ? "border-tier-green/30 bg-tier-green/5" : "border-tier-amber/30 bg-tier-amber/5"}`}>
        <div className="flex items-start gap-3">
          <div className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${consented ? "bg-tier-green/15" : "bg-tier-amber/15"}`}>
            {consented ? (
              <svg className="h-4 w-4 text-tier-green" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
              </svg>
            ) : (
              <svg className="h-4 w-4 text-tier-amber" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
              </svg>
            )}
          </div>
          <div>
            <p className={`text-sm font-medium ${consented ? "text-tier-green" : "text-tier-amber"}`}>
              {consented ? "Student has consented to share chat history" : "Student has not consented to share chat history"}
            </p>
            <p className="mt-1 text-sm text-dark-blue-light/70">
              {consented
                ? "All access is logged and auditable under FERPA guidelines."
                : "Only tier data and session metadata are available. Chat history will be shown once consent is granted."}
            </p>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Main Content */}
        <div className="space-y-6 lg:col-span-2">
          {/* Tier Assessment */}
          <Card>
            <CardHeader>
              <CardTitle>Tier Assessment</CardTitle>
            </CardHeader>
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <Badge tier={tierEvent.tier}>
                  {tierEvent.tier === "red" ? "Red Tier" : "Amber Tier"}
                </Badge>
                <span className="text-sm text-dark-blue-light/60">
                  {sourceLabels[tierEvent.source] || tierEvent.source}
                </span>
              </div>

              {tierEvent.tierReasoning?.rule_matched && (
                <div className="rounded-lg border border-teal-100 bg-teal-50/30 p-3">
                  <p className="text-xs font-medium text-dark-blue-light/50">Rule Matched</p>
                  <p className="mt-1 text-sm text-dark-blue">{tierEvent.tierReasoning.rule_matched}</p>
                </div>
              )}

              {tierEvent.tierReasoning?.score_breakdown && (
                <div>
                  <p className="mb-2 text-xs font-medium text-dark-blue-light/50">Score Breakdown</p>
                  <div className="grid grid-cols-2 gap-2">
                    {Object.entries(tierEvent.tierReasoning.score_breakdown).map(([key, value]) => (
                      <div key={key} className="rounded-lg border border-teal-100 bg-white p-2.5">
                        <p className="text-xs text-dark-blue-light/50">{key}</p>
                        <p className="mt-0.5 text-sm font-medium text-dark-blue">{String(value)}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </Card>

          {/* Chat Transcript */}
          <Card>
            <CardHeader>
              <CardTitle>Chat Transcript</CardTitle>
            </CardHeader>
            {!consented ? (
              <div className="flex flex-col items-center py-8 text-center">
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-gray-100 text-gray-400">
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
                  </svg>
                </div>
                <p className="text-sm font-medium text-dark-blue">Chat history not available</p>
                <p className="mt-1 text-sm text-dark-blue-light/50">
                  Student has not consented to share chat history.
                </p>
              </div>
            ) : messages.length === 0 ? (
              <div className="flex flex-col items-center py-8 text-center">
                <p className="text-sm text-dark-blue-light/50">No messages in this session.</p>
              </div>
            ) : (
              <div className="max-h-96 space-y-3 overflow-y-auto rounded-lg border border-teal-100 bg-warm-white p-4">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex ${msg.sender === "listener" ? "justify-end" : "justify-start"}`}
                  >
                    <div className={`flex flex-col ${msg.sender === "listener" ? "items-end" : "items-start"}`}>
                      <div
                        className={`max-w-xs rounded-xl px-4 py-2.5 text-sm ${
                          msg.sender === "listener"
                            ? "bg-teal-600 text-white"
                            : "bg-gray-100 text-dark-blue"
                        } ${msg.flagged ? "ring-2 ring-tier-red/40" : ""}`}
                      >
                        <p>{msg.text}</p>
                      </div>
                      <div className="mt-1 flex items-center gap-2">
                        <span className="text-[10px] text-dark-blue-light/40">
                          {msg.sender === "student" ? "Student" : "Listener"}
                        </span>
                        <span className="text-[10px] text-dark-blue-light/40">
                          {formatMessageTime(msg.createdAt)}
                        </span>
                        {msg.flagged && (
                          <span className="text-[10px] font-medium text-tier-red">flagged</span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Notes */}
          <Card>
            <CardHeader>
              <CardTitle>Professional Notes</CardTitle>
            </CardHeader>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add clinical notes for this session (optional)..."
              className="w-full resize-none rounded-lg border border-teal-200 bg-white px-4 py-3 text-sm text-dark-blue placeholder:text-gray-400 focus:border-teal-400 focus:outline-none focus:ring-2 focus:ring-teal-100"
              rows={4}
            />
          </Card>

          {/* Action Buttons */}
          <div className="flex items-center gap-3">
            <Button
              onClick={handleMarkReviewed}
              disabled={reviewing || reviewed}
            >
              {reviewed ? "Reviewed" : reviewing ? "Marking..." : "Mark as Reviewed"}
            </Button>
            <Button variant="secondary" disabled>
              Contact Student
            </Button>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Session Metadata */}
          <Card>
            <CardHeader>
              <CardTitle>Session Metadata</CardTitle>
            </CardHeader>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-dark-blue-light/60">Started</span>
                <span className="font-medium text-dark-blue">{formatTime(session.startedAt)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-dark-blue-light/60">Ended</span>
                <span className="font-medium text-dark-blue">
                  {session.endedAt ? formatTime(session.endedAt) : "—"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-dark-blue-light/60">Duration</span>
                <span className="font-medium text-dark-blue">
                  {formatDuration(session.startedAt, session.endedAt)}
                </span>
              </div>
              <div className="border-t border-teal-100 pt-3">
                <p className="text-xs font-medium text-dark-blue-light/50">Student ID</p>
                <p className="mt-1 font-mono text-xs text-dark-blue">{session.studentAnonymousId}</p>
              </div>
              {session.listenerAnonymousId && (
                <div>
                  <p className="text-xs font-medium text-dark-blue-light/50">Listener ID</p>
                  <p className="mt-1 font-mono text-xs text-dark-blue">{session.listenerAnonymousId}</p>
                </div>
              )}
            </div>
          </Card>

          {/* Escalation Log */}
          {escalationLog.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Escalation Log</CardTitle>
              </CardHeader>
              <div className="space-y-3">
                {escalationLog.map((entry, i) => (
                  <div key={i} className="border-l-2 border-teal-200 pl-3">
                    <p className="text-xs font-medium text-dark-blue">{entry.action}</p>
                    <p className="mt-0.5 text-xs text-dark-blue-light/50">
                      {formatTime(entry.timestamp)}
                      {entry.performedBy && ` by ${entry.performedBy}`}
                    </p>
                    {entry.notes && (
                      <p className="mt-1 text-xs text-dark-blue-light/60">{entry.notes}</p>
                    )}
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

const sourceLabels: Record<string, string> = {
  check_in: "Check-in",
  chat_flag: "Chat Flag",
  manual: "Manual",
};
