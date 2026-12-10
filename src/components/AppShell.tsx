"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Send, ListChecks, Settings, RotateCcw } from "lucide-react";
import { Logo } from "./ui";
import { useStore } from "@/lib/store";
import { deleteFile } from "@/lib/files";
import { useState, type ReactNode } from "react";

const nav = [
  { href: "/app/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/app/send/", label: "New request", icon: Send },
  { href: "/app/templates/", label: "Templates", icon: ListChecks },
  { href: "/app/settings/", label: "Settings", icon: Settings },
];

export default function AppShell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const firm = useStore((s) => s.settings.firmName);
  const staff = useStore((s) => s.settings.staffName);
  const reset = useStore((s) => s.resetDemo);
  const requests = useStore((s) => s.requests);

  const active = (href: string) =>
    href === "/app/" ? path === "/app/" || path === "/app" || path.startsWith("/app/request") : path.startsWith(href);

  const [armed, setArmed] = useState(false);

  async function onReset() {
    if (!armed) {
      setArmed(true);
      setTimeout(() => setArmed(false), 4000);
      return;
    }
    setArmed(false);
    for (const r of requests) for (const i of r.items) for (const f of i.files) if (!f.demo) await deleteFile(f.id);
    reset();
  }

  return (
    <div className="flex min-h-screen flex-1 flex-col md:flex-row">
      <aside className="flex shrink-0 flex-col border-b border-slate-200 bg-white md:w-60 md:border-r md:border-b-0">
        <div className="px-5 py-5">
          <Link href="/" aria-label="DocsGather home">
            <Logo />
          </Link>
          <p className="mt-3 truncate text-xs text-slate-500">{firm}</p>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-col md:pb-0">
          {nav.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-2.5 whitespace-nowrap rounded-lg px-3 py-2 text-sm ${
                active(href) ? "bg-brand-50 font-medium text-brand-700" : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              <Icon size={17} />
              {label}
            </Link>
          ))}
        </nav>
        <div className="mt-auto hidden border-t border-slate-100 p-4 md:block">
          <p className="text-sm font-medium">{staff}</p>
          <p className="text-xs text-slate-500">Demo workspace</p>
          <button onClick={onReset} className={`mt-3 inline-flex items-center gap-1.5 text-xs ${armed ? "font-medium text-red-700" : "text-slate-500 hover:text-slate-800"}`}>
            <RotateCcw size={13} /> {armed ? "Click again to reset everything" : "Reset demo data"}
          </button>
        </div>
      </aside>
      <main className="flex-1 px-4 py-6 md:px-10 md:py-8">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
    </div>
  );
}
