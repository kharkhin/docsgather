"use client";

import { useState } from "react";
import { Mail, MessageCircle, ShieldCheck, X } from "lucide-react";
import { useStore } from "@/lib/store";
import { Button, Card, Field, inputCls } from "@/components/ui";

export default function SettingsPage() {
  const settings = useStore((s) => s.settings);
  const update = useStore((s) => s.updateSettings);
  const [day, setDay] = useState("");

  const addDay = () => {
    const n = Number(day);
    if (!Number.isInteger(n) || n < 1 || n > 90 || settings.reminderDays.includes(n)) return;
    update({ reminderDays: [...settings.reminderDays, n].sort((a, b) => a - b) });
    setDay("");
  };

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
      <p className="mt-1 text-sm text-slate-500">Changes save automatically.</p>

      <Card className="mt-6 space-y-4 p-5">
        <h2 className="text-sm font-semibold">Firm</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Firm name" hint="Shown to clients on their upload page and in reminders.">
            <input className={inputCls} value={settings.firmName} onChange={(e) => update({ firmName: e.target.value })} />
          </Field>
          <Field label="Your name" hint="Reminders are signed with this name.">
            <input className={inputCls} value={settings.staffName} onChange={(e) => update({ staffName: e.target.value })} />
          </Field>
        </div>
      </Card>

      <Card className="mt-5 space-y-4 p-5">
        <h2 className="text-sm font-semibold">Automatic reminders</h2>
        <p className="text-sm text-slate-600">
          Clients are reminded on these days after a request is sent, and reminders stop as soon as everything is in.
        </p>
        <div className="flex flex-wrap items-center gap-2">
          {settings.reminderDays.map((d) => (
            <span key={d} className="inline-flex items-center gap-1 rounded-full bg-slate-100 py-1 pr-1.5 pl-3 text-sm">
              Day {d}
              <button
                aria-label={`Remove day ${d}`}
                onClick={() => update({ reminderDays: settings.reminderDays.filter((x) => x !== d) })}
                className="rounded-full p-0.5 text-slate-500 hover:bg-slate-200"
              >
                <X size={13} />
              </button>
            </span>
          ))}
          <input
            className={`${inputCls} w-24`}
            placeholder="Add day"
            inputMode="numeric"
            value={day}
            onChange={(e) => setDay(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addDay()}
          />
          <Button variant="secondary" onClick={addDay}>
            Add
          </Button>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <Toggle
            icon={<Mail size={16} />}
            label="Email"
            sub="Sent from your firm's address"
            on={settings.channels.email}
            onChange={(v) => update({ channels: { ...settings.channels, email: v } })}
          />
          <Toggle
            icon={<MessageCircle size={16} />}
            label="WhatsApp"
            sub="Sent from your WhatsApp Business number"
            on={settings.channels.whatsapp}
            onChange={(v) => update({ channels: { ...settings.channels, whatsapp: v } })}
          />
        </div>
      </Card>

      <Card className="mt-5 p-5">
        <div className="flex gap-3">
          <ShieldCheck className="mt-0.5 shrink-0 text-brand-700" size={20} />
          <div className="text-sm text-slate-600">
            <h2 className="font-semibold text-slate-900">Security and data</h2>
            <p className="mt-1">
              This demo stores everything in your own browser only. The live product keeps files in encrypted storage in
              Singapore, uses expiring links, logs every view and download, and lets each firm set how long files are kept.
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}

function Toggle({
  icon,
  label,
  sub,
  on,
  onChange,
}: {
  icon: React.ReactNode;
  label: string;
  sub: string;
  on: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <button
      role="switch"
      aria-checked={on}
      onClick={() => onChange(!on)}
      className={`flex items-center gap-3 rounded-xl p-3.5 text-left ring-1 ${on ? "bg-brand-50 ring-brand-500" : "ring-slate-200"}`}
    >
      <span className={on ? "text-brand-700" : "text-slate-400"}>{icon}</span>
      <span className="flex-1">
        <span className="block text-sm font-medium">{label}</span>
        <span className="block text-xs text-slate-500">{sub}</span>
      </span>
      <span className={`relative h-5 w-9 rounded-full transition ${on ? "bg-brand-600" : "bg-slate-300"}`}>
        <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition ${on ? "left-4.5" : "left-0.5"}`} />
      </span>
    </button>
  );
}
