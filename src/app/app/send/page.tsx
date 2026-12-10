"use client";

import Link from "next/link";
import { useState } from "react";
import { Check, Copy, Plus, Send, Users } from "lucide-react";
import { useStore } from "@/lib/store";
import { Button, Card, Field, Modal, inputCls } from "@/components/ui";
import { langNames } from "@/lib/i18n";
import type { Lang } from "@/lib/types";

export default function SendPage() {
  const templates = useStore((s) => s.templates);
  const clients = useStore((s) => s.clients);
  const requests = useStore((s) => s.requests);
  const send = useStore((s) => s.sendRequests);
  const addClient = useStore((s) => s.addClient);

  const [tplId, setTplId] = useState(templates[0]?.id ?? "");
  const tpl = templates.find((t) => t.id === tplId);
  const [picked, setPicked] = useState<string[]>([]);
  const [title, setTitle] = useState(templates[0]?.name ?? "");
  const [due, setDue] = useState(14);
  const [lang, setLang] = useState<Lang>("en");
  const [sentIds, setSentIds] = useState<string[] | null>(null);
  const [adding, setAdding] = useState(false);
  const [nc, setNc] = useState({ company: "", contactName: "", email: "", phone: "" });
  const [copied, setCopied] = useState("");

  const toggle = (id: string) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));

  if (sentIds) {
    const sent = requests.filter((r) => sentIds.includes(r.id));
    return (
      <div className="mx-auto max-w-2xl">
        <Card className="px-6 py-8 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-brand-50 text-brand-700">
            <Check />
          </div>
          <h1 className="mt-4 text-xl font-semibold">
            {sent.length} request{sent.length === 1 ? "" : "s"} sent
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Each client got their own link. Reminders start automatically if they don&apos;t finish.
          </p>
        </Card>
        <Card className="mt-4">
          {sent.map((r) => {
            const c = clients.find((x) => x.id === r.clientId);
            const link = `${window.location.origin}/r/?t=${r.token}`;
            return (
              <div key={r.id} className="flex items-center justify-between gap-3 border-t border-slate-100 px-5 py-3 first:border-t-0">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{c?.company}</p>
                  <p className="truncate text-xs text-slate-500">{link}</p>
                </div>
                <div className="flex shrink-0 gap-2">
                  <Button
                    variant="secondary"
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(link);
                        setCopied(r.id);
                      } catch {
                        window.prompt("Copy the client link:", link);
                      }
                    }}
                  >
                    {copied === r.id ? <Check size={15} /> : <Copy size={15} />} {copied === r.id ? "Copied" : "Copy"}
                  </Button>
                  <Link href={`/app/request/?id=${r.id}`}>
                    <Button variant="secondary">Open</Button>
                  </Link>
                </div>
              </div>
            );
          })}
        </Card>
        <div className="mt-4 flex justify-center gap-2">
          <Link href="/app/">
            <Button variant="secondary">Back to dashboard</Button>
          </Link>
          <Button
            onClick={() => {
              setSentIds(null);
              setPicked([]);
            }}
          >
            Send another
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight">New request</h1>
      <p className="mt-1 text-sm text-slate-500">Pick a checklist, choose clients, and send. Each client gets a private link.</p>

      <div className="mt-6 grid gap-5 lg:grid-cols-[1fr_340px]">
        <div className="space-y-5">
          <Card className="p-5">
            <h2 className="text-sm font-semibold">1. Checklist template</h2>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {templates.map((t) => (
                <button
                  key={t.id}
                  onClick={() => {
                    setTplId(t.id);
                    setTitle(t.name);
                  }}
                  className={`rounded-xl p-3.5 text-left ring-1 transition ${
                    t.id === tplId ? "bg-brand-50 ring-2 ring-brand-500" : "ring-slate-200 hover:bg-slate-50"
                  }`}
                >
                  <p className="text-sm font-medium">{t.name}</p>
                  <p className="mt-0.5 text-xs text-slate-500">{t.items.length} items</p>
                </button>
              ))}
            </div>
            <Link href="/app/templates/" className="mt-3 inline-block text-xs font-medium text-brand-700">
              Edit or create templates
            </Link>
          </Card>

          <Card className="p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold">2. Clients</h2>
              <div className="flex gap-2">
                <Button variant="ghost" onClick={() => setPicked(picked.length === clients.length ? [] : clients.map((c) => c.id))}>
                  <Users size={15} /> {picked.length === clients.length ? "Clear" : "Select all"}
                </Button>
                <Button variant="secondary" onClick={() => setAdding(true)}>
                  <Plus size={15} /> Add client
                </Button>
              </div>
            </div>
            <ul className="mt-3 divide-y divide-slate-100 rounded-xl ring-1 ring-slate-200">
              {clients.map((c) => (
                <li key={c.id}>
                  <label className="flex cursor-pointer items-center gap-3 px-3.5 py-2.5 hover:bg-slate-50">
                    <input
                      type="checkbox"
                      checked={picked.includes(c.id)}
                      onChange={() => toggle(c.id)}
                      className="h-4 w-4 accent-[var(--color-brand-600)]"
                    />
                    <span className="flex-1">
                      <span className="block text-sm font-medium">{c.company}</span>
                      <span className="block text-xs text-slate-500">
                        {c.contactName} · {c.email}
                      </span>
                    </span>
                  </label>
                </li>
              ))}
            </ul>
          </Card>

          <Card className="space-y-4 p-5">
            <h2 className="text-sm font-semibold">3. Details</h2>
            <Field label="Request title" hint="Clients see this at the top of their page.">
              <input className={inputCls} value={title} onChange={(e) => setTitle(e.target.value)} />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Due in">
                <select className={inputCls} value={due} onChange={(e) => setDue(Number(e.target.value))}>
                  {[7, 14, 21, 30, 45].map((d) => (
                    <option key={d} value={d}>
                      {d} days
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Client page language" hint="Clients can switch language themselves too.">
                <select className={inputCls} value={lang} onChange={(e) => setLang(e.target.value as Lang)}>
                  {(Object.keys(langNames) as Lang[]).map((l) => (
                    <option key={l} value={l}>
                      {langNames[l]}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
          </Card>
        </div>

        <div>
          <Card className="sticky top-6 p-5">
            <h2 className="text-sm font-semibold">Summary</h2>
            <p className="mt-2 text-sm text-slate-600">
              <span className="font-medium text-slate-900">{tpl?.name ?? "No template"}</span> to{" "}
              <span className="font-medium text-slate-900">
                {picked.length} client{picked.length === 1 ? "" : "s"}
              </span>
              , due in {due} days.
            </p>
            <ol className="mt-4 max-h-72 list-decimal space-y-1 overflow-auto pl-5 text-xs text-slate-600">
              {tpl?.items.map((i) => (
                <li key={i.id}>{i.label}</li>
              ))}
            </ol>
            <Button
              className="mt-5 w-full"
              disabled={!tpl || !picked.length || !title.trim()}
              onClick={() => setSentIds(send(tplId, picked, title.trim(), due, lang))}
            >
              <Send size={15} /> Send {picked.length ? picked.length : ""} request{picked.length === 1 ? "" : "s"}
            </Button>
          </Card>
        </div>
      </div>

      <Modal open={adding} onClose={() => setAdding(false)} title="Add a client">
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            const id = addClient(nc);
            setPicked((p) => [...p, id]);
            setNc({ company: "", contactName: "", email: "", phone: "" });
            setAdding(false);
          }}
        >
          <Field label="Company">
            <input required className={inputCls} value={nc.company} onChange={(e) => setNc({ ...nc, company: e.target.value })} />
          </Field>
          <Field label="Contact person">
            <input
              required
              className={inputCls}
              value={nc.contactName}
              onChange={(e) => setNc({ ...nc, contactName: e.target.value })}
            />
          </Field>
          <Field label="Email">
            <input required type="email" className={inputCls} value={nc.email} onChange={(e) => setNc({ ...nc, email: e.target.value })} />
          </Field>
          <Field label="WhatsApp number">
            <input className={inputCls} placeholder="+60 12-345 6789" value={nc.phone} onChange={(e) => setNc({ ...nc, phone: e.target.value })} />
          </Field>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setAdding(false)}>
              Cancel
            </Button>
            <Button type="submit">Add client</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
