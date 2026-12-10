"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, Send, ChevronRight } from "lucide-react";
import { useStore } from "@/lib/store";
import { Button, Card, Pill, ProgressBar } from "@/components/ui";
import { fmtDate, lastActivity, needsReview, progress, requestState, timeAgo } from "@/lib/util";

type Filter = "all" | "review" | "overdue" | "waiting" | "complete";

const stateMeta = {
  complete: { tone: "green", label: "Complete" },
  review: { tone: "amber", label: "To review" },
  overdue: { tone: "red", label: "Overdue" },
  waiting: { tone: "slate", label: "Waiting on client" },
} as const;

export default function Dashboard() {
  const router = useRouter();
  const requests = useStore((s) => s.requests);
  const clients = useStore((s) => s.clients);
  const [filter, setFilter] = useState<Filter>("all");
  const [q, setQ] = useState("");

  const rows = useMemo(
    () =>
      requests
        .map((r) => ({ r, client: clients.find((c) => c.id === r.clientId), state: requestState(r), p: progress(r) }))
        .sort((a, b) => lastActivity(b.r).localeCompare(lastActivity(a.r))),
    [requests, clients],
  );

  const counts = {
    all: rows.length,
    review: rows.filter((x) => x.state === "review").length,
    overdue: rows.filter((x) => x.state === "overdue").length,
    waiting: rows.filter((x) => x.state === "waiting").length,
    complete: rows.filter((x) => x.state === "complete").length,
  };
  const itemsToReview = requests.reduce((n, r) => n + needsReview(r), 0);
  const avg = rows.length ? Math.round(rows.reduce((n, x) => n + x.p.pct, 0) / rows.length) : 0;

  const shown = rows.filter(
    (x) =>
      (filter === "all" || x.state === filter) &&
      (!q || `${x.client?.company} ${x.client?.contactName} ${x.r.title}`.toLowerCase().includes(q.toLowerCase())),
  );

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
          <p className="mt-1 text-sm text-slate-500">Every client request, how far along it is, and what needs you.</p>
        </div>
        <Link href="/app/send/">
          <Button>
            <Send size={16} /> New request
          </Button>
        </Link>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Open requests" value={counts.all - counts.complete} />
        <Stat label="Items to review" value={itemsToReview} tone={itemsToReview ? "amber" : undefined} />
        <Stat label="Overdue requests" value={counts.overdue} tone={counts.overdue ? "red" : undefined} />
        <Stat label="Average completion" value={`${avg}%`} />
      </div>

      <Card className="mt-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-4 py-3">
          <div className="flex flex-wrap gap-1">
            {(["all", "review", "overdue", "waiting", "complete"] as Filter[]).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`rounded-lg px-3 py-1.5 text-sm ${
                  filter === f ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                {f === "all" ? "All" : stateMeta[f].label} <span className="opacity-60">{counts[f]}</span>
              </button>
            ))}
          </div>
          <div className="relative">
            <Search size={15} className="pointer-events-none absolute top-2.5 left-2.5 text-slate-400" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search clients"
              className="w-56 rounded-lg py-2 pr-3 pl-8 text-sm ring-1 ring-slate-200 focus:ring-2 focus:ring-brand-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs font-medium tracking-wide text-slate-500 uppercase">
                <th className="px-4 py-3">Client</th>
                <th className="px-4 py-3">Progress</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Due</th>
                <th className="px-4 py-3">Last activity</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {shown.map(({ r, client, state, p }) => (
                <tr
                  key={r.id}
                  onClick={() => router.push(`/app/request/?id=${r.id}`)}
                  className="cursor-pointer border-t border-slate-100 hover:bg-slate-50"
                >
                  <td className="px-4 py-3">
                    <div className="font-medium">{client?.company}</div>
                    <div className="text-xs text-slate-500">{r.title}</div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex w-40 items-center gap-2">
                      <ProgressBar pct={p.pct} />
                      <span className="w-12 shrink-0 text-xs text-slate-500 tabular-nums">
                        {p.done}/{p.total}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <Pill tone={stateMeta[state].tone}>
                      {state === "review" ? `${needsReview(r)} to review` : stateMeta[state].label}
                    </Pill>
                  </td>
                  <td className={`px-4 py-3 whitespace-nowrap ${state === "overdue" ? "text-red-700" : "text-slate-600"}`}>
                    {fmtDate(r.dueDate)}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-slate-500">{timeAgo(lastActivity(r))}</td>
                  <td className="px-4 py-3 text-slate-400">
                    <ChevronRight size={16} />
                  </td>
                </tr>
              ))}
              {!shown.length && (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-slate-500">
                    No requests here.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

function Stat({ label, value, tone }: { label: string; value: string | number; tone?: "amber" | "red" }) {
  const color = tone === "amber" ? "text-amber-700" : tone === "red" ? "text-red-700" : "text-slate-900";
  return (
    <Card className="px-4 py-4">
      <div className="text-xs font-medium text-slate-500">{label}</div>
      <div className={`mt-1 text-2xl font-semibold tabular-nums ${color}`}>{value}</div>
    </Card>
  );
}
