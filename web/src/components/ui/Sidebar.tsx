"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ReactNode } from "react";

interface SidebarItem {
  label: string;
  href: string;
  icon: ReactNode;
}

interface SidebarProps {
  title: string;
  items: SidebarItem[];
}

export function Sidebar({ title, items }: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside className="flex h-full w-60 flex-col border-r border-teal-100 bg-white">
      <div className="border-b border-teal-100 px-5 py-4">
        <Link href="/" className="text-lg font-bold text-teal-700">
          CampusWellness
        </Link>
        <p className="mt-0.5 text-xs text-teal-500">{title}</p>
      </div>
      <nav className="flex-1 px-3 py-4">
        {items.map((item) => {
          const active = pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                active
                  ? "bg-teal-50 text-teal-700"
                  : "text-dark-blue-light hover:bg-gray-50"
              }`}
            >
              {item.icon}
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-teal-100 px-5 py-3">
        <button
          onClick={() => {
            localStorage.removeItem("cw_user");
            localStorage.removeItem("cw_token");
            window.location.href = "/";
          }}
          className="text-xs text-gray-400 hover:text-tier-red transition-colors"
        >
          Sign out
        </button>
      </div>
    </aside>
  );
}
