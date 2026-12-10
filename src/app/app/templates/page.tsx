"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Copy, Plus, Save, Trash2 } from "lucide-react";
import { useStore } from "@/lib/store";
import { Button, Card, Field, inputCls } from "@/components/ui";
import type { ItemType, Template } from "@/lib/types";
import { uid } from "@/lib/util";

const typeLabels: Record<ItemType, string> = {
  file: "File upload",
  text: "Short answer",
  yesno: "Yes / no",
  date: "Date",
};

const blank = (): Template => ({
  id: uid("tpl_"),
  name: "New checklist",
  description: "",
  items: [{ id: uid("ti_"), label: "", type: "file", help: "", required: true }],
});

export default function TemplatesPage() {
  const templates = useStore((s) => s.templates);
  const save = useStore((s) => s.saveTemplate);
  const remove = useStore((s) => s.deleteTemplate);
  const [draft, setDraft] = useState<Template>(() => structuredClone(templates[0] ?? blank()));
  const [saved, setSaved] = useState(false);
  const [confirmDel, setConfirmDel] = useState(false);
  const isNew = !templates.some((t) => t.id === draft.id);

  const pick = (t: Template) => {
    setDraft(structuredClone(t));
    setSaved(false);
    setConfirmDel(false);
  };
  const patch = (p: Partial<Template>) => {
    setDraft((d) => ({ ...d, ...p }));
    setSaved(false);
  };
  const patchItem = (id: string, p: Partial<Template["items"][number]>) =>
    patch({ items: draft.items.map((i) => (i.id === id ? { ...i, ...p } : i)) });
  const move = (idx: number, dir: -1 | 1) => {
    const items = [...draft.items];
    const [it] = items.splice(idx, 1);
    items.splice(idx + dir, 0, it);
    patch({ items });
  };

  const valid = draft.name.trim() && draft.items.length && draft.items.every((i) => i.label.trim());

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Templates</h1>
          <p className="mt-1 text-sm text-slate-500">Reusable checklists. Build once, send to every client each year.</p>
        </div>
        <Button variant="secondary" onClick={() => pick(blank())}>
          <Plus size={15} /> New template
        </Button>
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-[260px_1fr]">
        <Card className="h-fit p-2">
          {templates.map((t) => (
            <button
              key={t.id}
              onClick={() => pick(t)}
              className={`block w-full rounded-lg px-3 py-2.5 text-left ${
                t.id === draft.id ? "bg-brand-50 text-brand-700" : "hover:bg-slate-50"
              }`}
            >
              <span className="block text-sm font-medium">{t.name}</span>
              <span className="block text-xs text-slate-500">{t.items.length} items</span>
            </button>
          ))}
          {isNew && (
            <div className="rounded-lg bg-brand-50 px-3 py-2.5 text-sm font-medium text-brand-700">{draft.name || "Untitled"} (unsaved)</div>
          )}
        </Card>

        <Card className="p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Template name">
              <input className={inputCls} value={draft.name} onChange={(e) => patch({ name: e.target.value })} />
            </Field>
            <Field label="Description">
              <input className={inputCls} value={draft.description} onChange={(e) => patch({ description: e.target.value })} />
            </Field>
          </div>

          <h3 className="mt-6 text-sm font-semibold">Checklist items</h3>
          <ol className="mt-3 space-y-3">
            {draft.items.map((it, idx) => (
              <li key={it.id} className="rounded-xl p-3.5 ring-1 ring-slate-200">
                <div className="flex flex-wrap items-start gap-3">
                  <span className="mt-2 w-5 text-xs text-slate-400 tabular-nums">{idx + 1}</span>
                  <div className="grid min-w-0 flex-1 gap-2 sm:grid-cols-[1fr_160px]">
                    <input
                      className={inputCls}
                      placeholder="What do you need? e.g. Bank statements, full year"
                      value={it.label}
                      onChange={(e) => patchItem(it.id, { label: e.target.value })}
                    />
                    <select className={inputCls} value={it.type} onChange={(e) => patchItem(it.id, { type: e.target.value as ItemType })}>
                      {(Object.keys(typeLabels) as ItemType[]).map((k) => (
                        <option key={k} value={k}>
                          {typeLabels[k]}
                        </option>
                      ))}
                    </select>
                    <input
                      className={`${inputCls} sm:col-span-2`}
                      placeholder="Help text for the client (optional)"
                      value={it.help}
                      onChange={(e) => patchItem(it.id, { help: e.target.value })}
                    />
                    <label className="flex items-center gap-2 text-xs text-slate-600">
                      <input
                        type="checkbox"
                        checked={it.required}
                        onChange={(e) => patchItem(it.id, { required: e.target.checked })}
                        className="accent-[var(--color-brand-600)]"
                      />
                      Required
                    </label>
                  </div>
                  <div className="flex gap-1">
                    <IconBtn label="Move up" disabled={idx === 0} onClick={() => move(idx, -1)}>
                      <ArrowUp size={15} />
                    </IconBtn>
                    <IconBtn label="Move down" disabled={idx === draft.items.length - 1} onClick={() => move(idx, 1)}>
                      <ArrowDown size={15} />
                    </IconBtn>
                    <IconBtn label="Delete item" onClick={() => patch({ items: draft.items.filter((x) => x.id !== it.id) })}>
                      <Trash2 size={15} />
                    </IconBtn>
                  </div>
                </div>
              </li>
            ))}
          </ol>
          <Button
            variant="ghost"
            className="mt-3"
            onClick={() => patch({ items: [...draft.items, { id: uid("ti_"), label: "", type: "file", help: "", required: true }] })}
          >
            <Plus size={15} /> Add item
          </Button>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
            <div className="flex gap-2">
              {!isNew && (
                <>
                  <Button
                    variant="secondary"
                    onClick={() =>
                      pick({
                        ...structuredClone(draft),
                        id: uid("tpl_"),
                        name: `${draft.name} (copy)`,
                        items: draft.items.map((i) => ({ ...i, id: uid("ti_") })),
                      })
                    }
                  >
                    <Copy size={15} /> Duplicate
                  </Button>
                  <Button
                    variant="danger"
                    disabled={templates.length <= 1}
                    onClick={() => {
                      if (!confirmDel) {
                        setConfirmDel(true);
                        return;
                      }
                      remove(draft.id);
                      const next = templates.find((t) => t.id !== draft.id);
                      if (next) pick(next);
                    }}
                  >
                    <Trash2 size={15} /> {confirmDel ? "Click again to delete" : "Delete"}
                  </Button>
                </>
              )}
            </div>
            <div className="flex items-center gap-3">
              {saved && <span className="text-sm text-brand-700">Saved</span>}
              {!valid && <span className="text-xs text-slate-500">Every item needs a name.</span>}
              <Button
                disabled={!valid}
                onClick={() => {
                  save({ ...draft, name: draft.name.trim() });
                  setSaved(true);
                }}
              >
                <Save size={15} /> Save template
              </Button>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}

function IconBtn({
  label,
  children,
  ...rest
}: { label: string; children: React.ReactNode } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...rest}
      title={label}
      aria-label={label}
      className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 disabled:opacity-30"
    >
      {children}
    </button>
  );
}
