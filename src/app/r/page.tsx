"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AlertCircle, CheckCircle2, FileText, Lock, Upload, X } from "lucide-react";
import { useStore } from "@/lib/store";
import { saveFile, deleteFile } from "@/lib/files";
import { t, langNames } from "@/lib/i18n";
import { Button, Logo, ProgressBar, inputCls } from "@/components/ui";
import { fmtDate, fmtSize, itemDone, progress, uid } from "@/lib/util";
import type { FileMeta, Lang, RequestItem } from "@/lib/types";

const MAX_BYTES = 25 * 1024 * 1024;

export default function ClientPage() {
  const tok = useSearchParams().get("t") ?? "";
  const req = useStore((s) => s.requests.find((r) => r.token === tok));
  const client = useStore((s) => s.clients.find((c) => c.id === req?.clientId));
  const firm = useStore((s) => s.settings.firmName);
  const viewed = useStore((s) => s.clientViewed);
  const setLang = useStore((s) => s.setLang);

  useEffect(() => {
    if (tok) viewed(tok);
  }, [tok, viewed]);

  if (!req) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center p-10 text-center">
        <Logo />
        <p className="mt-6 max-w-sm text-sm text-slate-600">
          This link isn&apos;t valid any more. Please ask your accountant for a new one.
        </p>
      </div>
    );
  }

  const lang = req.lang;
  const p = progress(req);
  const required = req.items.filter((i) => i.required);
  const allDone = required.every(itemDone) && req.items.every((i) => i.status !== "rejected");
  const fixes = req.items.filter((i) => i.status === "rejected");

  return (
    <div className="flex-1 bg-[#f4f6f5]">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3">
          <div className="min-w-0">
            <p className="text-xs text-slate-500">{t(lang, "requestFrom")}</p>
            <p className="truncate font-semibold">{firm}</p>
          </div>
          <select
            aria-label="Language"
            value={lang}
            onChange={(e) => setLang(tok, e.target.value as Lang)}
            className="rounded-lg bg-white px-2.5 py-1.5 text-sm ring-1 ring-slate-300"
          >
            {(Object.keys(langNames) as Lang[]).map((l) => (
              <option key={l} value={l}>
                {langNames[l]}
              </option>
            ))}
          </select>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-6 pb-20">
        <h1 className="text-xl font-semibold tracking-tight">{req.title}</h1>
        <p className="mt-1 text-sm text-slate-600">
          {t(lang, "hello", { name: client?.contactName ?? "", company: client?.company ?? "" })}
        </p>

        <div className="sticky top-0 z-10 -mx-4 mt-4 bg-[#f4f6f5]/95 px-4 py-3 backdrop-blur">
          <div className="flex justify-between text-sm">
            <span className="font-medium">{t(lang, "progress", { done: p.done, total: p.total })}</span>
            <span className="text-slate-500">
              {t(lang, "due")}: {fmtDate(req.dueDate)}
            </span>
          </div>
          <ProgressBar pct={p.pct} className="mt-2" />
        </div>

        {allDone && (
          <div className="mt-4 flex gap-3 rounded-xl bg-brand-50 p-4 ring-1 ring-brand-100">
            <CheckCircle2 className="shrink-0 text-brand-600" />
            <div>
              <p className="font-semibold text-brand-900">{t(lang, "allDone")}</p>
              <p className="mt-0.5 text-sm text-brand-900/80">{t(lang, "allDoneSub", { firm })}</p>
            </div>
          </div>
        )}

        {fixes.length > 0 && (
          <div className="mt-4 flex gap-3 rounded-xl bg-red-50 p-4 text-sm text-red-800 ring-1 ring-red-200">
            <AlertCircle size={18} className="shrink-0" />
            <p>
              {fixes.length} × {t(lang, "statusRejected")}: {fixes.map((f) => f.label).join(", ")}
            </p>
          </div>
        )}

        <ul className="mt-4 space-y-3">
          {req.items.map((item) => (
            <ItemCard key={item.id} item={item} tok={tok} lang={lang} />
          ))}
        </ul>

        <div className="mt-8 space-y-2 text-center text-xs text-slate-500">
          <p className="inline-flex items-center gap-1.5">
            <Lock size={12} /> {t(lang, "secure", { firm })}
          </p>
          <p>{t(lang, "questions", { firm })}</p>
          <p className="flex items-center justify-center gap-1.5 pt-4 opacity-70">
            Powered by <Logo className="text-xs" />
          </p>
        </div>
      </main>
    </div>
  );
}

function ItemCard({ item, tok, lang }: { item: RequestItem; tok: string; lang: Lang }) {
  const submit = useStore((s) => s.clientSubmit);
  const removeFile = useStore((s) => s.clientRemoveFile);
  const [text, setText] = useState(item.value ?? "");
  const [drag, setDrag] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const locked = item.status === "approved";

  const statusKey = {
    pending: "statusPending",
    submitted: "statusSubmitted",
    approved: "statusApproved",
    rejected: "statusRejected",
  }[item.status];
  const statusCls = {
    pending: "bg-slate-100 text-slate-600",
    submitted: "bg-sky-50 text-sky-700",
    approved: "bg-brand-50 text-brand-700",
    rejected: "bg-red-50 text-red-700",
  }[item.status];

  async function onFiles(list: FileList | null) {
    if (!list?.length) return;
    setError("");
    const files = Array.from(list);
    const tooBig = files.find((f) => f.size > MAX_BYTES);
    if (tooBig) {
      setError(`${tooBig.name}: max 25 MB`);
      return;
    }
    setBusy(true);
    const metas: FileMeta[] = [];
    for (const f of files) {
      const id = uid("f_");
      await saveFile(id, f);
      metas.push({ id, name: f.name, size: f.size, mime: f.type, uploadedAt: new Date().toISOString() });
    }
    submit(tok, item.id, { files: metas });
    setBusy(false);
    if (inputRef.current) inputRef.current.value = "";
  }

  return (
    <li
      className={`rounded-xl bg-white p-4 ring-1 ${
        item.status === "rejected" ? "ring-red-200" : itemDone(item) ? "ring-slate-200" : "ring-slate-300"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 gap-2.5">
          {itemDone(item) ? (
            <CheckCircle2 size={20} className="mt-0.5 shrink-0 text-brand-600" />
          ) : (
            <span className="mt-0.5 h-5 w-5 shrink-0 rounded-full border-2 border-slate-300" />
          )}
          <div className="min-w-0">
            <p className="font-medium">
              {item.label} {!item.required && <span className="text-xs font-normal text-slate-400">({t(lang, "optional")})</span>}
            </p>
            {item.help && <p className="mt-0.5 text-sm text-slate-500">{item.help}</p>}
          </div>
        </div>
        <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${statusCls}`}>{t(lang, statusKey)}</span>
      </div>

      {item.status === "rejected" && item.rejectReason && (
        <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">
          <span className="font-medium">{t(lang, "fixThis")}</span> {item.rejectReason}
        </p>
      )}

      <div className="mt-3 pl-7">
        {item.type === "file" && (
          <>
            {item.files.length > 0 && (
              <ul className="mb-2 space-y-1.5">
                {item.files.map((f) => (
                  <li key={f.id} className="flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2 text-sm ring-1 ring-slate-200">
                    <FileText size={15} className="shrink-0 text-slate-400" />
                    <span className="min-w-0 flex-1 truncate">{f.name}</span>
                    <span className="text-xs text-slate-400">{fmtSize(f.size)}</span>
                    {!locked && (
                      <button
                        aria-label={`${t(lang, "remove")} ${f.name}`}
                        onClick={async () => {
                          removeFile(tok, item.id, f.id);
                          if (!f.demo) await deleteFile(f.id);
                        }}
                        className="rounded p-0.5 text-slate-400 hover:bg-slate-200 hover:text-slate-700"
                      >
                        <X size={14} />
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            )}
            {!locked && (
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDrag(true);
                }}
                onDragLeave={() => setDrag(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDrag(false);
                  onFiles(e.dataTransfer.files);
                }}
                className={`flex flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed px-4 py-5 text-center text-sm transition sm:flex-row sm:gap-1.5 ${
                  drag ? "border-brand-500 bg-brand-50" : "border-slate-200"
                }`}
              >
                <Upload size={16} className="text-slate-400" />
                <span className="text-slate-500">{t(lang, "dropHere")}</span>
                <button onClick={() => inputRef.current?.click()} className="font-medium text-brand-700 hover:underline" disabled={busy}>
                  {busy ? "…" : t(lang, "browse")}
                </button>
                <input ref={inputRef} type="file" multiple hidden onChange={(e) => onFiles(e.target.files)} />
              </div>
            )}
            {error && <p className="mt-1.5 text-xs text-red-700">{error}</p>}
          </>
        )}

        {item.type === "yesno" && (
          <div className="flex gap-2">
            {(["yes", "no"] as const).map((v) => {
              const val = v === "yes" ? "Yes" : "No";
              const active = item.value === val && item.status !== "pending";
              return (
                <button
                  key={v}
                  disabled={locked}
                  onClick={() => submit(tok, item.id, { value: val })}
                  className={`rounded-lg px-5 py-2 text-sm font-medium ring-1 ${
                    active ? "bg-brand-600 text-white ring-brand-600" : "bg-white ring-slate-300 hover:bg-slate-50"
                  } disabled:opacity-60`}
                >
                  {t(lang, v)}
                </button>
              );
            })}
          </div>
        )}

        {(item.type === "text" || item.type === "date") && (
          <div className="flex flex-wrap gap-2">
            {item.type === "text" ? (
              <textarea
                className={`${inputCls} min-h-20 flex-1`}
                placeholder={t(lang, "typeAnswer")}
                value={text}
                disabled={locked}
                onChange={(e) => setText(e.target.value)}
              />
            ) : (
              <input
                type="date"
                className={`${inputCls} w-48`}
                value={text}
                disabled={locked}
                onChange={(e) => setText(e.target.value)}
              />
            )}
            {!locked && (
              <Button
                className="self-start"
                disabled={!text.trim() || (text === item.value && item.status === "submitted")}
                onClick={() => submit(tok, item.id, { value: text.trim() })}
              >
                {t(lang, "save")}
              </Button>
            )}
          </div>
        )}
      </div>
    </li>
  );
}
