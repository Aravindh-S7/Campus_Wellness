"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { Card, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";

interface ListenerStats {
  weeklyCount: number;
  cap: number;
  certificationStatus: string;
}

interface PendingRequest {
  sessionId: string;
  anonymousId: string;
  genderPreference?: string;
  createdAt: string;
}

interface ActiveSession {
  sessionId: string;
  anonymousId: string;
  startedAt: string;
}

interface PastSession {
  sessionId: string;
  startedAt: string;
  endedAt: string;
  status: "closed" | "escalated";
  flags?: string[];
}

export default function ListenerDashboard() {
  const router = useRouter();
  const [isOnline, setIsOnline] = useState(false);
  const [stats, setStats] = useState<ListenerStats | null>(null);
  const [pendingRequests, setPendingRequests] = useState<PendingRequest[]>([]);
  const [activeSessions, setActiveSessions] = useState<ActiveSession[]>([]);
  const [history, setHistory] = useState<PastSession[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      const [statsRes, activeRes, historyRes] = await Promise.all([
        api.get<ListenerStats>("/chat/listener/stats"),
        api.get<ActiveSession[]>("/chat/listener/active"),
        api.get<PastSession[]>("/chat/listener/sessions"),
      ]);
      setStats(statsRes);
      setActiveSessions(activeRes);
      setHistory(historyRes);
    } catch {
      // API may not be running; keep empty states
    }
  }, []);

  const fetchPending = useCallback(async () => {
    try {
      const res = await api.get<PendingRequest[]>("/chat/listener/pending");
      setPendingRequests(res);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchPending, 10000);
    fetchPending();
    return () => clearInterval(interval);
  }, [fetchData, fetchPending]);

  const toggleOnline = async () => {
    try {
      await api.post("/chat/listener/online", { online: !isOnline });
      setIsOnline(!isOnline);
    } catch {
      // ignore
    }
  };

  const acceptRequest = async (sessionId: string) => {
    try {
      await api.post(`/chat/accept/${sessionId}`);
      router.push(`/listener/session/${sessionId}`);
    } catch {
      // ignore
    }
  };

  const formatTime = (iso: string) => {
    const diff = Date.now() - new Date(iso).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return "just now";
    if (mins < 60) return `${mins}m`;
    return `${Math.floor(mins / 60)}h ${mins % 60}m`;
  };

  const weeklyCap = stats?.cap ?? 10;
  const weeklyCount = stats?.weeklyCount ?? 0;
  const progress = Math.min((weeklyCount / weeklyCap) * 100, 100);
  const capWarning = weeklyCount >= weeklyCap;
  const capNearLimit = weeklyCount >= weeklyCap - 2 && !capWarning;

  return (
    <div className="mx-auto max-w-5xl px-6 py-8">
      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-dark-blue">Welcome back</h1>
          <p className="mt-1 text-sm text-dark-blue-light/60">
            Thank you for being a peer listener. Your support makes a difference.
          </p>
        </div>
        <div className="flex items-center gap-3">
          {stats?.certificationStatus && (
            <Badge tier={stats.certificationStatus === "certified" ? "green" : "amber"}>
              {stats.certificationStatus === "certified" ? "Certified" : "In Training"}
            </Badge>
          )}
          <span className={`flex items-center gap-2 text-sm font-medium ${isOnline ? "text-tier-green" : "text-gray-400"}`}>
            <span className={`h-2 w-2 rounded-full ${isOnline ? "bg-tier-green" : "bg-gray-300"}`} />
            {isOnline ? "Available" : "Offline"}
          </span>
          <Button
            variant={isOnline ? "secondary" : "primary"}
            size="sm"
            onClick={toggleOnline}
          >
            {isOnline ? "Go Offline" : "Go Online"}
          </Button>
        </div>
      </div>

      {/* Session Cap */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Weekly Session Cap</CardTitle>
        </CardHeader>
        <div className="flex items-center gap-4">
          <div className="flex-1">
            <div className="mb-1 flex items-baseline justify-between">
              <span className="text-sm font-medium text-dark-blue">
                {weeklyCount} / {weeklyCap} sessions this week
              </span>
              {capWarning && (
                <span className="text-xs font-medium text-tier-red">Cap reached</span>
              )}
              {capNearLimit && (
                <span className="text-xs font-medium text-tier-amber">Approaching limit</span>
              )}
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-gray-100">
              <div
                className={`h-full rounded-full transition-all ${
                  capWarning
                    ? "bg-tier-red"
                    : capNearLimit
                    ? "bg-tier-amber"
                    : "bg-teal-500"
                }`}
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Incoming Requests */}
        <Card>
          <CardHeader>
            <CardTitle>Incoming Requests</CardTitle>
          </CardHeader>
          {!isOnline ? (
            <EmptyState
              icon={
                <svg className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 18v-5.25m0 0a6.01 6.01 0 001.5-.189m-1.5.189a6.01 6.01 0 01-1.5-.189m3.75 7.478a12.06 12.06 0 01-4.5 0m3.75 2.383a14.406 14.406 0 01-3 0M14.25 18v-.192c0-.983.658-1.823 1.508-2.316a7.5 7.5 0 10-7.517 0c.85.493 1.509 1.333 1.509 2.316V18" />
                </svg>
              }
              title="You are currently offline"
              description="Go online to start receiving requests from peers who need support."
            />
          ) : pendingRequests.length === 0 ? (
            <EmptyState
              icon={
                <svg className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 8.511c.884.284 1.5 1.128 1.5 2.097v4.286c0 1.136-.847 2.1-1.98 2.193-.34.027-.68.052-1.02.072v3.091l-3-3c-1.354 0-2.694-.055-4.02-.163a2.115 2.115 0 01-.825-.242m9.345-8.334a2.126 2.126 0 00-.476-.095 48.64 48.64 0 00-8.048 0c-1.131.094-1.976 1.057-1.976 2.192v4.286c0 .837.46 1.58 1.155 1.951m9.345-8.334V6.637c0-1.621-1.152-3.026-2.76-3.235A48.455 48.455 0 0011.25 3c-2.115 0-4.198.137-6.24.402-1.608.209-2.76 1.614-2.76 3.235v6.226c0 1.621 1.152 3.026 2.76 3.235.577.075 1.157.14 1.74.194V21l4.155-4.155" />
                </svg>
              }
              title="No pending requests"
              description="When a peer needs support, their request will appear here. You are ready to help."
            />
          ) : (
            <div className="space-y-3">
              {pendingRequests.map((req) => (
                <div
                  key={req.sessionId}
                  className="flex items-center justify-between rounded-lg border border-teal-100 bg-teal-50/30 p-3"
                >
                  <div>
                    <p className="text-sm font-medium text-dark-blue">{req.anonymousId}</p>
                    <div className="mt-1 flex items-center gap-2 text-xs text-dark-blue-light/50">
                      <span>Waiting {formatTime(req.createdAt)}</span>
                      {req.genderPreference && (
                        <span className="rounded bg-teal-100 px-1.5 py-0.5 text-teal-700">
                          Prefers {req.genderPreference}
                        </span>
                      )}
                    </div>
                  </div>
                  <Button size="sm" onClick={() => acceptRequest(req.sessionId)}>
                    Accept
                  </Button>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Active Sessions */}
        <Card>
          <CardHeader>
            <CardTitle>Active Sessions</CardTitle>
          </CardHeader>
          {activeSessions.length === 0 ? (
            <EmptyState
              icon={
                <svg className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
              }
              title="No active sessions"
              description="Your current sessions will appear here once you accept a request."
            />
          ) : (
            <div className="space-y-3">
              {activeSessions.map((session) => (
                <button
                  key={session.sessionId}
                  onClick={() => router.push(`/listener/session/${session.sessionId}`)}
                  className="flex w-full items-center justify-between rounded-lg border border-teal-100 bg-teal-50/30 p-3 text-left transition-colors hover:bg-teal-50"
                >
                  <div>
                    <p className="text-sm font-medium text-dark-blue">{session.anonymousId}</p>
                    <p className="mt-0.5 text-xs text-dark-blue-light/50">
                      Started {formatTime(session.startedAt)} ago
                    </p>
                  </div>
                  <Badge tier="green">Active</Badge>
                </button>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Session History */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Session History</CardTitle>
        </CardHeader>
        {history.length === 0 ? (
          <EmptyState
            icon={
              <svg className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            }
            title="No session history"
            description="Completed support sessions will appear here with notes and follow-up status."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-teal-100 text-xs font-medium text-dark-blue-light/50">
                  <th className="pb-2 pr-4">Session ID</th>
                  <th className="pb-2 pr-4">Started</th>
                  <th className="pb-2 pr-4">Ended</th>
                  <th className="pb-2 pr-4">Status</th>
                  <th className="pb-2">Flags</th>
                </tr>
              </thead>
              <tbody>
                {history.map((session) => (
                  <tr
                    key={session.sessionId}
                    onClick={() => router.push(`/listener/session/${session.sessionId}`)}
                    className="cursor-pointer border-b border-teal-50 transition-colors hover:bg-teal-50/50"
                  >
                    <td className="py-3 pr-4 font-mono text-xs text-dark-blue">
                      {session.sessionId.slice(0, 8)}...
                    </td>
                    <td className="py-3 pr-4 text-dark-blue-light/60">
                      {new Date(session.startedAt).toLocaleDateString()}
                    </td>
                    <td className="py-3 pr-4 text-dark-blue-light/60">
                      {session.endedAt ? new Date(session.endedAt).toLocaleDateString() : "—"}
                    </td>
                    <td className="py-3 pr-4">
                      <Badge tier={session.status === "escalated" ? "amber" : "green"}>
                        {session.status}
                      </Badge>
                    </td>
                    <td className="py-3">
                      {session.flags && session.flags.length > 0 ? (
                        <div className="flex gap-1">
                          {session.flags.map((flag) => (
                            <Badge key={flag} tier="red">{flag}</Badge>
                          ))}
                        </div>
                      ) : (
                        <span className="text-dark-blue-light/30">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
