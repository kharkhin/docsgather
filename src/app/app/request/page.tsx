"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import {
  ArrowLeft,
  Bell,
  Check,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Mail,
  MessageCircle,
  Phone,
  X,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { Button, Card, Modal, ProgressBar, StatusBadge, inputCls } from "@/components/ui";
import { downloadOne, downloadZip } from "@/lib/files";
import { fmtDate, fmtDateTime, fmtSize, needsReview, progress } from "@/lib/util";
import { langNames } from "@/lib/i18n";
import type { DocRequest, Settings } from "@/lib/types";

export default function RequestPage() {
  const id = useSearchParams().get("id");
  const req = useStore((s) => s.requests.find((r) => r.id === id));
  const client = useStore((s) => s.clients.find((c) => c.id === req?.clientId));
  const settings = useStore((s) => s.settings);
  const review = useStore((s) => s.reviewItem);
  const remind = useStore((s) => s.sendReminder);

  const [rejecting, setRejecting] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const [showReminder, setShowReminder] = useState(false);
  const [toast, setToast] = useState("");

  if (!req) {
    return (
      <div className="py-20 text-center">
        <p className="text-slate-600">This request doesn&apos;t exist, or the demo was reset.</p>
        <Link href="/app/" className="mt-3 inline-block text-sm font-medium text-brand-700">
          Back to dashboard
        </Link>
      </div>
    );
  }

  const p = progress(req);
  const link = `${window.location.origin}/r/?t=${req.token}`;
  const toReview = req.items.filter((i) => i.status === "submitted");

  function flash(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(""), 2500);
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(link);
      flash("Client link copied");
    } catch {
      window.prompt("Copy the client link:", link);
    }
  }

  async function zip() {
    const n = await downloadZip(req!, client);
    flash(n ? `Downloaded ${n} files as a zip` : "Nothing uploaded yet: zip contains the audit trail only");
  }

  return (
    <div>
      <Link href="/app/" className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800">
        <ArrowLeft size={15} /> Dashboard
      </Link>

      <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{client?.company}</h1>
          <p className="mt-1 text-sm text-slate-500">
            {req.title} · due {fmtDate(req.dueDate)} · client language {langNames[req.lang]}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={copyLink}>
            <Copy size={15} /> Copy client link
          </Button>
          <a href={`/r/?t=${req.token}`} target="_blank" rel="noreferrer">
            <Button variant="secondary">
              <ExternalLink size={15} /> Open as client
            </Button>
          </a>
          <Button variant="secondary" onClick={() => setShowReminder(true)} disabled={p.pct === 100}>
            <Bell size={15} /> Send reminder
          </Button>
          <Button onClick={zip}>
            <Download size={15} /> Download all
          </Button>
        </div>
      </div>

      <Card className="mt-5 flex flex-wrap items-center gap-6 px-5 py-4">
        <div className="min-w-56 flex-1">
          <div className="flex justify-between text-sm">
            <span className="font-medium">
              {p.done} of {p.total} items received
            </span>
            <span className="text-slate-500 tabular-nums">{p.pct}%</span>
          </div>
          <ProgressBar pct={p.pct} className="mt-2" />
        </div>
        {toReview.length > 0 && (
          <Button
            variant="secondary"
            onClick={() => {
              toReview.forEach((i) => review(req.id, i.id, "approved"));
              flash(`Approved ${toReview.length} items`);
            }}
          >
            <Check size={15} /> Approve all {toReview.length} submitted
          </Button>
        )}
      </Card>

      <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_320px]">
        <Card>
          <div className="border-b border-slate-100 px-5 py-3 text-sm font-medium">
            Checklist {needsReview(req) > 0 && <span className="ml-1 text-amber-700">· {needsReview(req)} to review</span>}
          </div>
          <ul>
            {req.items.map((item, idx) => (
              <li key={item.id} className="border-t border-slate-100 px-5 py-4 first:border-t-0">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-slate-400 tabular-nums">{String(idx + 1).padStart(2, "0")}</span>
                      <span className="font-medium">{item.label}</span>
                      {!item.required && <span className="text-xs text-slate-400">optional</span>}
                    </div>
                    <p className="mt-0.5 pl-7 text-xs text-slate-500">{item.help}</p>

                    {(item.files.length > 0 || item.value) && (
                      <div className="mt-2 space-y-1.5 pl-7">
                        {item.files.map((f) => (
                          <button
                            key={f.id}
                            onClick={() => downloadOne(f)}
                            className="flex items-center gap-2 rounded-md bg-slate-50 px-2.5 py-1.5 text-left text-xs text-slate-700 ring-1 ring-slate-200 hover:bg-slate-100"
                          >
                            <FileText size={14} className="text-slate-400" />
                            <span className="truncate">{f.name}</span>
                            <span className="text-slate-400">{fmtSize(f.size)}</span>
                            <Download size={13} className="text-slate-400" />
                          </button>
                        ))}
                        {item.value && (
                          <p className="rounded-md bg-slate-50 px-2.5 py-1.5 text-xs text-slate-700 ring-1 ring-slate-200">
                            {item.value}
                          </p>
                        )}
                      </div>
                    )}
                    {item.status === "rejected" && item.rejectReason && (
                      <p className="mt-2 pl-7 text-xs text-red-700">Sent back: {item.rejectReason}</p>
                    )}

                    {rejecting === item.id && (
                      <div className="mt-3 flex flex-wrap gap-2 pl-7">
                        <input
                          autoFocus
                          className={`${inputCls} flex-1`}
                          placeholder="What should the client fix?"
                          value={reason}
                          onChange={(e) => setReason(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" && reason.trim()) {
                              review(req.id, item.id, "rejected", reason.trim());
                              setRejecting(null);
                              setReason("");
                            }
                          }}
                        />
                        <Button
                          variant="danger"
                          disabled={!reason.trim()}
                          onClick={() => {
                            review(req.id, item.id, "rejected", reason.trim());
                            setRejecting(null);
                            setReason("");
                          }}
                        >
                          Send back
                        </Button>
                        <Button variant="ghost" onClick={() => setRejecting(null)}>
                          Cancel
                        </Button>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <StatusBadge status={item.status} />
                    {(item.status === "submitted" || item.status === "approved") && rejecting !== item.id && (
                      <>
                        {item.status === "submitted" && (
                          <button
                            title="Approve"
                            aria-label={`Approve ${item.label}`}
                            onClick={() => review(req.id, item.id, "approved")}
                            className="rounded-md p-1.5 text-brand-700 ring-1 ring-brand-100 hover:bg-brand-50"
                          >
                            <Check size={16} />
                          </button>
                        )}
                        <button
                          title="Send back to client"
                          aria-label={`Reject ${item.label}`}
                          onClick={() => {
                            setRejecting(item.id);
                            setReason("");
                          }}
                          className="rounded-md p-1.5 text-red-700 ring-1 ring-red-100 hover:bg-red-50"
                        >
                          <X size={16} />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </Card>

        <div className="space-y-5">
          <Card className="px-5 py-4">
            <h3 className="text-sm font-medium">Client contact</h3>
            <p className="mt-2 text-sm">{client?.contactName}</p>
            <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
              <Mail size={13} /> {client?.email}
            </p>
            <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
              <Phone size={13} /> {client?.phone}
            </p>
          </Card>

          <Card className="px-5 py-4">
            <h3 className="text-sm font-medium">Reminders</h3>
            <p className="mt-2 text-sm text-slate-600">
              {req.remindersSent} sent so far. Automatic reminders go out on days{" "}
              {settings.reminderDays.join(", ")} until everything is in.
            </p>
            <p className="mt-2 text-xs text-slate-500">
              Channels: {[settings.channels.email && "email", settings.channels.whatsapp && "WhatsApp"].filter(Boolean).join(", ") || "none"}
            </p>
          </Card>

          <Card className="px-5 py-4">
            <h3 className="text-sm font-medium">Activity</h3>
            <ol className="mt-3 max-h-96 space-y-3 overflow-auto pr-1">
              {[...req.events].reverse().map((e) => (
                <li key={e.id} className="flex gap-2.5 text-xs">
                  <span
                    className={`mt-1 h-2 w-2 shrink-0 rounded-full ${
                      e.actor === "client" ? "bg-brand-500" : e.actor === "firm" ? "bg-slate-500" : "bg-amber-400"
                    }`}
                  />
                  <div>
                    <p className="text-slate-700">{e.text}</p>
                    <p className="text-slate-400">{fmtDateTime(e.at)}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Card>
        </div>
      </div>

      <ReminderModal
        open={showReminder}
        onClose={() => setShowReminder(false)}
        req={req}
        clientName={client?.contactName ?? "there"}
        settings={settings}
        link={link}
        onSend={() => {
          remind(req.id);
          setShowReminder(false);
          flash("Reminder sent");
        }}
      />

      {toast && (
        <div className="fixed right-6 bottom-6 z-50 rounded-lg bg-slate-900 px-4 py-2.5 text-sm text-white shadow-lg">{toast}</div>
      )}
    </div>
  );
}

function ReminderModal({
  open,
  onClose,
  req,
  clientName,
  settings,
  link,
  onSend,
}: {
  open: boolean;
  onClose: () => void;
  req: DocRequest;
  clientName: string;
  settings: Settings;
  link: string;
  onSend: () => void;
}) {
  const p = progress(req);
  const left = p.total - p.done;
  const fixes = req.items.filter((i) => i.status === "rejected").length;
  const msg = `Hi ${clientName}, this is ${settings.staffName} from ${settings.firmName}. ${left} item${
    left === 1 ? " is" : "s are"
  } still needed for "${req.title}", due ${fmtDate(req.dueDate)}.${
    fixes ? ` ${fixes} of them need a quick fix.` : ""
  } You can upload everything here, no login needed: ${link}`;

  return (
    <Modal open={open} onClose={onClose} title="Send a reminder now" wide>
      <p className="text-sm text-slate-600">
        This preview is what {clientName} receives. In the live product the message goes out through your email domain and
        WhatsApp Business number.
      </p>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        {settings.channels.email && (
          <div className="rounded-xl ring-1 ring-slate-200">
            <div className="flex items-center gap-1.5 border-b border-slate-100 px-3 py-2 text-xs font-medium text-slate-500">
              <Mail size={13} /> Email
            </div>
            <div className="p-3 text-sm">
              <p className="font-medium">Reminder: documents for {req.title}</p>
              <p className="mt-2 text-slate-700">{msg}</p>
            </div>
          </div>
        )}
        {settings.channels.whatsapp && (
          <div className="rounded-xl bg-[#e9f5ee] ring-1 ring-slate-200">
            <div className="flex items-center gap-1.5 border-b border-slate-200/70 px-3 py-2 text-xs font-medium text-slate-500">
              <MessageCircle size={13} /> WhatsApp
            </div>
            <div className="p-3">
              <p className="rounded-lg rounded-tl-none bg-white px-3 py-2 text-sm text-slate-800 shadow-sm">{msg}</p>
            </div>
          </div>
        )}
      </div>
      {!settings.channels.email && !settings.channels.whatsapp && (
        <p className="mt-4 text-sm text-red-700">Turn on email or WhatsApp in Settings first.</p>
      )}
      <div className="mt-5 flex justify-end gap-2">
        <Button variant="ghost" onClick={onClose}>
          Cancel
        </Button>
        <Button onClick={onSend} disabled={!settings.channels.email && !settings.channels.whatsapp}>
          <Bell size={15} /> Send reminder
        </Button>
      </div>
    </Modal>
  );
}
