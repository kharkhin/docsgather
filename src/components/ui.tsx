"use client";

import { use, type ReactNode, type ButtonHTMLAttributes, useEffect } from "react";
import { browser } from "react-dom";
import { X } from "lucide-react";
import type { ItemStatus } from "@/lib/types";

/** Renders children only in the browser: the demo data lives in localStorage. */
export function BrowserOnly({ children }: { children: ReactNode }) {
  use(browser("Demo data is stored in this browser's localStorage."));
  return <>{children}</>;
}

export function Loading() {
  return (
    <div className="flex flex-1 items-center justify-center p-16 text-sm text-slate-500">Loading DocsGather…</div>
  );
}

type Variant = "primary" | "secondary" | "ghost" | "danger";
const variants: Record<Variant, string> = {
  primary: "bg-brand-600 text-white hover:bg-brand-700 shadow-sm",
  secondary: "bg-white text-slate-800 ring-1 ring-slate-300 hover:bg-slate-50",
  ghost: "text-slate-700 hover:bg-slate-100",
  danger: "bg-white text-red-700 ring-1 ring-red-200 hover:bg-red-50",
};

export function Button({
  variant = "primary",
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return (
    <button
      {...props}
      className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${className}`}
    />
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-xl bg-white ring-1 ring-slate-200 ${className}`}>{children}</div>;
}

export function ProgressBar({ pct, className = "" }: { pct: number; className?: string }) {
  return (
    <div className={`h-2 w-full overflow-hidden rounded-full bg-slate-100 ${className}`}>
      <div
        className={`h-full rounded-full transition-all ${pct === 100 ? "bg-brand-500" : "bg-brand-600"}`}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

const statusStyle: Record<ItemStatus, string> = {
  pending: "bg-slate-100 text-slate-600",
  submitted: "bg-amber-50 text-amber-800 ring-1 ring-amber-200",
  approved: "bg-brand-50 text-brand-700 ring-1 ring-brand-100",
  rejected: "bg-red-50 text-red-700 ring-1 ring-red-200",
};

export function StatusBadge({ status, label }: { status: ItemStatus; label?: string }) {
  const text = label ?? { pending: "Waiting", submitted: "To review", approved: "Approved", rejected: "Rejected" }[status];
  return <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${statusStyle[status]}`}>{text}</span>;
}

export function Pill({ tone, children }: { tone: "green" | "amber" | "red" | "slate"; children: ReactNode }) {
  const tones = {
    green: "bg-brand-50 text-brand-700",
    amber: "bg-amber-50 text-amber-800",
    red: "bg-red-50 text-red-700",
    slate: "bg-slate-100 text-slate-600",
  };
  return <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${tones[tone]}`}>{children}</span>;
}

export function Modal({
  open,
  onClose,
  title,
  children,
  wide,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  wide?: boolean;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4" onClick={onClose}>
      <div
        role="dialog"
        aria-label={title}
        className={`max-h-[90vh] w-full overflow-auto rounded-2xl bg-white shadow-xl ${wide ? "max-w-2xl" : "max-w-md"}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <h2 className="font-semibold">{title}</h2>
          <button onClick={onClose} aria-label="Close" className="rounded p-1 text-slate-500 hover:bg-slate-100">
            <X size={18} />
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-slate-700">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-slate-500">{hint}</span>}
    </label>
  );
}

export const inputCls =
  "w-full rounded-lg border-0 bg-white px-3 py-2 text-sm ring-1 ring-slate-300 placeholder:text-slate-400 focus:ring-2 focus:ring-brand-500 focus:outline-none";

export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 font-semibold tracking-tight ${className}`}>
      <svg width="26" height="26" viewBox="0 0 32 32" aria-hidden>
        <rect width="32" height="32" rx="8" fill="var(--color-brand-600)" />
        <path d="M10 9h8l5 5v9a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2V11a2 2 0 0 1 2-2z" fill="#fff" opacity=".95" />
        <path d="M12 18l3 3 5-6" stroke="var(--color-brand-600)" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      DocsGather
    </span>
  );
}
