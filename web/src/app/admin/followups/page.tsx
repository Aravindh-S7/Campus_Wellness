"use client";

import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

const placeholderFollowups = [
  { id: "1", sessionId: "S-1042", date: "2026-07-14", tier: "green" as const, status: "Completed", note: "Student doing well" },
  { id: "2", sessionId: "S-1039", date: "2026-07-13", tier: "amber" as const, status: "Pending", note: "Scheduled check-in" },
  { id: "3", sessionId: "S-1035", date: "2026-07-11", tier: "red" as const, status: "Urgent", note: "Escalated to professional" },
  { id: "4", sessionId: "S-1030", date: "2026-07-10", tier: "green" as const, status: "Completed", note: "Resolved" },
  { id: "5", sessionId: "S-1028", date: "2026-07-09", tier: "amber" as const, status: "Pending", note: "Second follow-up" },
];

const statusStyles: Record<string, string> = {
  Completed: "bg-tier-green/15 text-tier-green",
  Pending: "bg-tier-amber/15 text-tier-amber",
  Urgent: "bg-tier-red/15 text-tier-red",
};

export default function FollowupsPage() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-dark-blue">Follow-up Tracking</h1>
        <p className="mt-1 text-sm text-dark-blue-light/60">
          Monitor follow-up status for sessions that required further attention.
        </p>
      </div>

      <Card padding="sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-teal-100">
                <th className="px-4 py-3 font-medium text-dark-blue-light/60">Session</th>
                <th className="px-4 py-3 font-medium text-dark-blue-light/60">Date</th>
                <th className="px-4 py-3 font-medium text-dark-blue-light/60">Tier</th>
                <th className="px-4 py-3 font-medium text-dark-blue-light/60">Status</th>
                <th className="px-4 py-3 font-medium text-dark-blue-light/60">Note</th>
                <th className="px-4 py-3 font-medium text-dark-blue-light/60">Action</th>
              </tr>
            </thead>
            <tbody>
              {placeholderFollowups.map((f) => (
                <tr key={f.id} className="border-b border-gray-50 last:border-0">
                  <td className="px-4 py-3 font-medium text-dark-blue">{f.sessionId}</td>
                  <td className="px-4 py-3 text-dark-blue-light/60">{f.date}</td>
                  <td className="px-4 py-3">
                    <Badge tier={f.tier}>{f.tier}</Badge>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${statusStyles[f.status]}`}>
                      {f.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-dark-blue-light/60">{f.note}</td>
                  <td className="px-4 py-3">
                    <Button variant="ghost" size="sm">View</Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
