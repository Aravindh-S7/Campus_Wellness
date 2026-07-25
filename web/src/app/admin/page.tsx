"use client";

import { Card, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";

const stats = [
  { label: "Active Listeners", value: "—", color: "teal" },
  { label: "Total Sessions", value: "—", color: "teal" },
  { label: "Escalations", value: "—", color: "amber" },
  { label: "Follow-up Rate", value: "—", color: "green" },
];

export default function AdminDashboard() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-dark-blue">Admin Dashboard</h1>
        <p className="mt-1 flex items-center gap-2 text-sm text-dark-blue-light/60">
          Platform overview
          <Badge tier="default">Aggregate only — no individual student data</Badge>
        </p>
      </div>

      {/* Stat Cards */}
      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.label}>
            <p className="text-sm text-dark-blue-light/60">{stat.label}</p>
            <p className="mt-1 text-3xl font-bold text-dark-blue">{stat.value}</p>
          </Card>
        ))}
      </div>

      {/* Chart Placeholders */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Sessions Over Time</CardTitle>
          </CardHeader>
          <div className="flex h-48 items-center justify-center rounded-lg border border-dashed border-teal-200 bg-teal-50/30">
            <p className="text-sm text-dark-blue-light/40">Chart: sessions over time</p>
          </div>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Escalation Breakdown</CardTitle>
          </CardHeader>
          <div className="flex h-48 items-center justify-center rounded-lg border border-dashed border-teal-200 bg-teal-50/30">
            <p className="text-sm text-dark-blue-light/40">Chart: escalation categories</p>
          </div>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Listener Activity</CardTitle>
          </CardHeader>
          <div className="flex h-48 items-center justify-center rounded-lg border border-dashed border-teal-200 bg-teal-50/30">
            <p className="text-sm text-dark-blue-light/40">Chart: listener hours &amp; sessions</p>
          </div>
        </Card>
      </div>
    </div>
  );
}
