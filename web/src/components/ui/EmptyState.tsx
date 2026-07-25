import { ReactNode } from "react";

interface EmptyStateProps {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-teal-200 bg-teal-50/30 px-6 py-16 text-center">
      <div className="mb-4 text-teal-400">{icon}</div>
      <h3 className="text-lg font-semibold text-dark-blue">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-dark-blue-light/70">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
