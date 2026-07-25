"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { Card, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";

interface EscalatedSession {
  sessionId: string;
  tier: "red" | "amber";
  source: "check_in" | "chat_flag" | "manual";
  escalatedAt: string;
  chatHistoryShared: boolean;
  studentAnonymousId?: string;
}

export default function ProfessionalIntake() {
  const router = useRouter();
  const [sessions, setSessions] = useState<EscalatedSession[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchSessions = useCallback(async () => {
    try {
      const data = await api.get<EscalatedSession[]>("/escalation/escalated-sessions");
      setSessions(data);
    } catch {
      // API may not be running; keep empty state
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSessions();
  }, [fetchSessions]);

  const sourceLabels: Record<string, string> = {
    check_in: "Check-in",
    chat_flag: "Chat Flag",
    manual: "Manual",
  };

  const formatTime = (iso: string) => {
    const date = new Date(iso);
    return date.toLocaleString(undefined, {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="mx-auto max-w-5xl px-6 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-dark-blue">Professional Intake</h1>
        <p className="mt-1 text-sm text-dark-blue-light/60">
          Escalated sessions requiring clinical review
        </p>
      </div>

      {/* Consent Notice */}
      <Card className="mb-6 border-tier-amber/30 bg-tier-amber/5">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-tier-amber/15">
            <svg className="h-4 w-4 text-tier-amber" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
            </svg>
          </div>
          <div>
            <p className="text-sm font-medium text-tier-amber">Consent Required</p>
            <p className="mt-1 text-sm text-dark-blue-light/70">
              Escalated session data is shared only after explicit student consent. All interactions
              are protected under FERPA and institutional privacy policies. You can only view chat
              history from sessions where the student has opted in to professional review.
            </p>
          </div>
        </div>
      </Card>

      {/* Escalated Sessions */}
      {loading ? (
        <Card>
          <div className="flex items-center justify-center py-12">
            <p className="text-sm text-dark-blue-light/50">Loading escalated sessions...</p>
          </div>
        </Card>
      ) : sessions.length === 0 ? (
        <EmptyState
          icon={
            <svg className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
            </svg>
          }
          title="No escalated sessions"
          description="When a peer listener escalates a session and the student consents to professional review, it will appear here for clinical intake."
        />
      ) : (
        <Card padding="sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-teal-100 text-xs font-medium text-dark-blue-light/50">
                  <th className="pb-2 pl-3 pr-4">Session ID</th>
                  <th className="pb-2 pr-4">Tier</th>
                  <th className="pb-2 pr-4">Source</th>
                  <th className="pb-2 pr-4">Escalated At</th>
                  <th className="pb-2 pr-3">Consent</th>
                </tr>
              </thead>
              <tbody>
                {sessions.map((session) => (
                  <tr
                    key={session.sessionId}
                    onClick={() => router.push(`/professional/session/${session.sessionId}`)}
                    className="cursor-pointer border-b border-teal-50 transition-colors hover:bg-teal-50/50 last:border-0"
                  >
                    <td className="py-3 pl-3 pr-4 font-mono text-xs text-dark-blue">
                      {session.sessionId.slice(0, 8)}...
                    </td>
                    <td className="py-3 pr-4">
                      <Badge tier={session.tier}>
                        {session.tier === "red" ? "Red" : "Amber"}
                      </Badge>
                    </td>
                    <td className="py-3 pr-4 text-dark-blue-light/60">
                      {sourceLabels[session.source] || session.source}
                    </td>
                    <td className="py-3 pr-4 text-dark-blue-light/60">
                      {formatTime(session.escalatedAt)}
                    </td>
                    <td className="py-3 pr-3">
                      {session.chatHistoryShared ? (
                        <Badge tier="green">Consented</Badge>
                      ) : (
                        <span className="inline-flex items-center rounded-full border border-gray-200 bg-gray-50 px-2.5 py-0.5 text-xs font-medium text-gray-500">
                          Pending
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
