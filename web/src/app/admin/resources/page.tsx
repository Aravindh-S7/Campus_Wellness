"use client";

import { Card, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

const placeholderResources = [
  { id: "1", title: "Understanding Anxiety", category: "Article", status: "Active" as const },
  { id: "2", title: "Crisis Hotline Numbers", category: "Resource Card", status: "Active" as const },
  { id: "3", title: "Self-Care Guide for Students", category: "PDF", status: "Draft" as const },
  { id: "4", title: "Mindfulness Exercises", category: "Video", status: "Active" as const },
  { id: "5", title: "Exam Stress Toolkit", category: "Bundle", status: "Archived" as const },
];

const statusTier: Record<string, "green" | "amber" | "default"> = {
  Active: "green",
  Draft: "amber",
  Archived: "default",
};

export default function ResourcesPage() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-dark-blue">Resources</h1>
          <p className="mt-1 text-sm text-dark-blue-light/60">
            Manage mental health resources shared with listeners and students.
          </p>
        </div>
        <Button size="sm">
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
          Add Resource
        </Button>
      </div>

      <Card padding="sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-teal-100">
                <th className="px-4 py-3 font-medium text-dark-blue-light/60">Title</th>
                <th className="px-4 py-3 font-medium text-dark-blue-light/60">Category</th>
                <th className="px-4 py-3 font-medium text-dark-blue-light/60">Status</th>
                <th className="px-4 py-3 font-medium text-dark-blue-light/60">Actions</th>
              </tr>
            </thead>
            <tbody>
              {placeholderResources.map((r) => (
                <tr key={r.id} className="border-b border-gray-50 last:border-0">
                  <td className="px-4 py-3 font-medium text-dark-blue">{r.title}</td>
                  <td className="px-4 py-3 text-dark-blue-light/60">{r.category}</td>
                  <td className="px-4 py-3">
                    <Badge tier={statusTier[r.status]}>{r.status}</Badge>
                  </td>
                  <td className="px-4 py-3">
                    <Button variant="ghost" size="sm">Edit</Button>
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
