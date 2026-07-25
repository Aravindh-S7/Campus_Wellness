"use client";

import Link from "next/link";
import { loginAs } from "@/lib/auth";

export default function Home() {
  const handleLogin = (role: "listener" | "admin" | "professional") => {
    loginAs(role);
    window.location.href = `/${role}`;
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-teal-50 via-white to-teal-50 px-4">
      <div className="mx-auto max-w-2xl text-center">
        {/* Logo / Brand */}
        <div className="mb-8">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-teal-600 shadow-lg shadow-teal-200">
            <svg className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
          </div>
          <h1 className="text-4xl font-bold tracking-tight text-dark-blue">
            Campus<span className="text-teal-600">Wellness</span>
          </h1>
          <p className="mt-3 text-lg text-dark-blue-light/70">
            A safe space for campus mental health support.
            <br />
            Anonymous peer listening, professional escalation, and关怀 tracking.
          </p>
        </div>

        {/* Login Buttons */}
        <div className="flex flex-col gap-4 sm:flex-row sm:justify-center">
          <button
            onClick={() => handleLogin("listener")}
            className="group flex items-center gap-3 rounded-xl border border-teal-200 bg-white px-8 py-5 text-left shadow-sm transition-all hover:border-teal-400 hover:shadow-md"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-teal-50 text-teal-600 transition-colors group-hover:bg-teal-100">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
              </svg>
            </div>
            <div>
              <p className="font-semibold text-dark-blue">Peer Listener</p>
              <p className="text-xs text-dark-blue-light/60">Support fellow students</p>
            </div>
          </button>

          <button
            onClick={() => handleLogin("admin")}
            className="group flex items-center gap-3 rounded-xl border border-teal-200 bg-white px-8 py-5 text-left shadow-sm transition-all hover:border-teal-400 hover:shadow-md"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-teal-50 text-teal-600 transition-colors group-hover:bg-teal-100">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7" />
              </svg>
            </div>
            <div>
              <p className="font-semibold text-dark-blue">Admin</p>
              <p className="text-xs text-dark-blue-light/60">Manage resources &amp; analytics</p>
            </div>
          </button>

          <button
            onClick={() => handleLogin("professional")}
            className="group flex items-center gap-3 rounded-xl border border-teal-200 bg-white px-8 py-5 text-left shadow-sm transition-all hover:border-teal-400 hover:shadow-md"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-teal-50 text-teal-600 transition-colors group-hover:bg-teal-100">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            <div>
              <p className="font-semibold text-dark-blue">Professional</p>
              <p className="text-xs text-dark-blue-light/60">Clinical intake &amp; escalation</p>
            </div>
          </button>
        </div>

        <p className="mt-8 text-xs text-dark-blue-light/40">
          All sessions are confidential. Your privacy matters.
        </p>
      </div>
    </div>
  );
}
