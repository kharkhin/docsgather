import type { DocRequest, RequestItem } from "./types";

export const uid = (prefix = "") =>
  prefix + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

export const token = () =>
  Array.from({ length: 3 }, () => Math.random().toString(36).slice(2, 8)).join("");

export function itemDone(i: RequestItem) {
  return i.status === "submitted" || i.status === "approved";
}

export function progress(r: DocRequest) {
  const total = r.items.length || 1;
  const done = r.items.filter(itemDone).length;
  return { done, total: r.items.length, pct: Math.round((done / total) * 100) };
}

export function needsReview(r: DocRequest) {
  return r.items.filter((i) => i.status === "submitted").length;
}

export function isOverdue(r: DocRequest) {
  return progress(r).pct < 100 && new Date(r.dueDate) < new Date(new Date().toDateString());
}

export function requestState(r: DocRequest): "complete" | "review" | "overdue" | "waiting" {
  if (r.items.every((i) => i.status === "approved")) return "complete";
  if (needsReview(r) > 0) return "review";
  if (isOverdue(r)) return "overdue";
  return "waiting";
}

export function lastActivity(r: DocRequest) {
  return r.events.length ? r.events[r.events.length - 1].at : r.createdAt;
}

export function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-MY", { day: "numeric", month: "short", year: "numeric" });
}

export function fmtDateTime(iso: string) {
  return new Date(iso).toLocaleString("en-MY", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function timeAgo(iso: string) {
  const s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  return `${Math.floor(s / 86400)} d ago`;
}

export function fmtSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

export function daysFromNow(n: number) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString();
}

export function slug(s: string) {
  return s.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "").slice(0, 60) || "item";
}
