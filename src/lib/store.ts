"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { AuditEvent, Client, DocRequest, FileMeta, ItemStatus, Lang, Settings, Template } from "./types";
import { buildRequest, defaultSettings, seedClients, seedRequests, seedTemplates } from "./seed";
import { uid } from "./util";

interface State {
  settings: Settings;
  clients: Client[];
  templates: Template[];
  requests: DocRequest[];

  saveTemplate: (t: Template) => void;
  deleteTemplate: (id: string) => void;
  addClient: (c: Omit<Client, "id">) => string;
  sendRequests: (templateId: string, clientIds: string[], title: string, dueInDays: number, lang: Lang) => string[];
  reviewItem: (reqId: string, itemId: string, status: Extract<ItemStatus, "approved" | "rejected">, reason?: string) => void;
  sendReminder: (reqId: string) => void;
  clientSubmit: (token: string, itemId: string, data: { value?: string; files?: FileMeta[] }) => void;
  clientRemoveFile: (token: string, itemId: string, fileId: string) => void;
  clientViewed: (token: string) => void;
  setLang: (token: string, lang: Lang) => void;
  updateSettings: (s: Partial<Settings>) => void;
  resetDemo: () => void;
}

function fresh() {
  const templates = seedTemplates();
  const clients = seedClients();
  return { settings: defaultSettings, templates, clients, requests: seedRequests(templates, clients) };
}

const ev = (actor: AuditEvent["actor"], text: string): AuditEvent => ({
  id: uid("ev_"),
  at: new Date().toISOString(),
  actor,
  text,
});

export const useStore = create<State>()(
  persist(
    (set, get) => ({
      ...fresh(),

      saveTemplate: (t) =>
        set((s) => ({
          templates: s.templates.some((x) => x.id === t.id)
            ? s.templates.map((x) => (x.id === t.id ? t : x))
            : [...s.templates, t],
        })),

      deleteTemplate: (id) => set((s) => ({ templates: s.templates.filter((t) => t.id !== id) })),

      addClient: (c) => {
        const id = uid("c_");
        set((s) => ({ clients: [...s.clients, { ...c, id }] }));
        return id;
      },

      sendRequests: (templateId, clientIds, title, dueInDays, lang) => {
        const tpl = get().templates.find((t) => t.id === templateId);
        if (!tpl) return [];
        const created = clientIds.map((cid) => buildRequest(tpl, cid, { title, dueInDays, lang }));
        set((s) => ({ requests: [...created, ...s.requests] }));
        return created.map((r) => r.id);
      },

      reviewItem: (reqId, itemId, status, reason) =>
        set((s) => ({
          requests: s.requests.map((r) => {
            if (r.id !== reqId) return r;
            const item = r.items.find((i) => i.id === itemId);
            if (!item) return r;
            const text =
              status === "approved" ? `Approved "${item.label}"` : `Rejected "${item.label}": ${reason || "no reason given"}`;
            return {
              ...r,
              items: r.items.map((i) =>
                i.id === itemId ? { ...i, status, rejectReason: status === "rejected" ? reason : undefined } : i,
              ),
              events: [...r.events, ev("firm", text)],
            };
          }),
        })),

      sendReminder: (reqId) =>
        set((s) => {
          const ch = s.settings.channels;
          const via = [ch.email && "email", ch.whatsapp && "WhatsApp"].filter(Boolean).join(" and ") || "email";
          return {
            requests: s.requests.map((r) =>
              r.id === reqId
                ? { ...r, remindersSent: r.remindersSent + 1, events: [...r.events, ev("system", `Reminder sent by ${via}`)] }
                : r,
            ),
          };
        }),

      clientSubmit: (token, itemId, data) =>
        set((s) => ({
          requests: s.requests.map((r) => {
            if (r.token !== token) return r;
            const client = s.clients.find((c) => c.id === r.clientId);
            const item = r.items.find((i) => i.id === itemId);
            if (!item) return r;
            return {
              ...r,
              items: r.items.map((i) =>
                i.id === itemId
                  ? {
                      ...i,
                      status: "submitted" as const,
                      value: data.value ?? i.value,
                      files: data.files ? [...i.files, ...data.files] : i.files,
                      rejectReason: undefined,
                    }
                  : i,
              ),
              events: [...r.events, ev("client", `${client?.contactName ?? "Client"} submitted "${item.label}"`)],
            };
          }),
        })),

      clientRemoveFile: (token, itemId, fileId) =>
        set((s) => ({
          requests: s.requests.map((r) => {
            if (r.token !== token) return r;
            return {
              ...r,
              items: r.items.map((i) => {
                if (i.id !== itemId) return i;
                const files = i.files.filter((f) => f.id !== fileId);
                return { ...i, files, status: files.length || i.value ? i.status : "pending" };
              }),
            };
          }),
        })),

      clientViewed: (token) =>
        set((s) => ({
          requests: s.requests.map((r) => {
            if (r.token !== token) return r;
            const last = r.events[r.events.length - 1];
            // Log at most one "opened" event per 10 minutes.
            if (last?.text.includes("opened the request") && Date.now() - new Date(last.at).getTime() < 600_000) return r;
            const client = s.clients.find((c) => c.id === r.clientId);
            return { ...r, events: [...r.events, ev("client", `${client?.contactName ?? "Client"} opened the request`)] };
          }),
        })),

      setLang: (token, lang) => set((s) => ({ requests: s.requests.map((r) => (r.token === token ? { ...r, lang } : r)) })),

      updateSettings: (p) => set((s) => ({ settings: { ...s.settings, ...p } })),

      resetDemo: () => set(fresh()),
    }),
    { name: "docsgather-demo-v1" },
  ),
);
