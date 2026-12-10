import type { Client, DocRequest, ItemStatus, RequestItem, Settings, Template, TemplateItem } from "./types";
import { daysFromNow, token, uid } from "./util";

const ti = (label: string, type: TemplateItem["type"], help: string, required = true): TemplateItem => ({
  id: uid("ti_"),
  label,
  type,
  help,
  required,
});

export function seedTemplates(): Template[] {
  return [
    {
      id: "tpl_audit",
      name: "Year-end audit PBC list",
      description: "Prepared-by-client items for a statutory audit of a Sdn Bhd.",
      items: [
        ti("Trial balance as at year end", "file", "Excel export from your accounting system, all accounts."),
        ti("Bank statements, all accounts, full year", "file", "PDF statements for every month of the financial year."),
        ti("Bank confirmation authorisation letter", "file", "Signed by two directors on company letterhead."),
        ti("Fixed asset register", "file", "Include additions and disposals with invoices above RM5,000."),
        ti("Debtors ageing report", "file", "As at year end, by customer."),
        ti("Creditors ageing report", "file", "As at year end, by supplier."),
        ti("Stock count sheets", "file", "Signed count sheets from the year-end stocktake.", false),
        ti("Board minutes for the year", "file", "All directors' and shareholders' meeting minutes."),
        ti("Any litigation or claims against the company?", "yesno", "Tell us if there are ongoing or threatened legal cases."),
        ti("Date of last stocktake", "date", "Leave blank if you do not hold stock.", false),
      ],
    },
    {
      id: "tpl_monthly",
      name: "Monthly bookkeeping pack",
      description: "Documents needed to close the books each month.",
      items: [
        ti("Bank statements for the month", "file", "PDF for every business account."),
        ti("Sales invoices issued", "file", "All invoices, including e-invoices validated on MyInvois."),
        ti("Purchase invoices and receipts", "file", "Photos are fine if they are clear."),
        ti("Payroll summary", "file", "Including EPF, SOCSO and EIS contributions."),
        ti("Anything unusual this month?", "text", "New loans, big purchases, new customers or suppliers.", false),
      ],
    },
    {
      id: "tpl_ssm",
      name: "SSM company onboarding",
      description: "Know-your-client documents for a new company secretarial client.",
      items: [
        ti("Certificate of incorporation (Form 9 / Section 17)", "file", "Copy of the SSM certificate."),
        ti("Constitution, if any", "file", "Upload if the company has adopted one.", false),
        ti("Directors' IC or passport copies", "file", "Front and back for every director."),
        ti("Shareholders' IC copies or company profiles", "file", "Every shareholder with 10% or more."),
        ti("Registered business address", "text", "Full address including postcode."),
        ti("Financial year end", "date", "The last day of the company's financial year."),
      ],
    },
    {
      id: "tpl_tax",
      name: "Corporate tax (Form C) pack",
      description: "Items needed to prepare the company's annual tax return.",
      items: [
        ti("Audited financial statements", "file", "Signed copy."),
        ti("Capital allowance schedule", "file", "Assets claimed this year and brought forward."),
        ti("CP204 estimate and instalment receipts", "file", "Receipts for monthly tax instalments paid."),
        ti("Entertainment and donation details", "file", "Breakdown, with approved-institution receipts for donations."),
        ti("Any change in business activity?", "yesno", "Tell us about new or stopped business lines."),
      ],
    },
  ];
}

export function seedClients(): Client[] {
  return [
    { id: "c1", company: "Seri Maju Trading Sdn Bhd", contactName: "Aisyah Rahman", email: "aisyah@serimaju.my", phone: "+60 12-345 6789" },
    { id: "c2", company: "Golden Lotus Restaurant Sdn Bhd", contactName: "Lim Wei Jie", email: "weijie@goldenlotus.my", phone: "+60 16-222 1188" },
    { id: "c3", company: "Kinabalu Agro Supplies Sdn Bhd", contactName: "Jonathan Lee", email: "jon@kinabaluagro.my", phone: "+60 88-551 203" },
    { id: "c4", company: "Nusantara Digital Sdn Bhd", contactName: "Priya Nair", email: "priya@nusantaradigital.my", phone: "+60 17-889 0042" },
    { id: "c5", company: "Teh Brothers Hardware Enterprise", contactName: "Teh Kok Leong", email: "kokleong@tehbros.my", phone: "+60 12-670 3321" },
    { id: "c6", company: "Harmoni Wellness Centre Sdn Bhd", contactName: "Nurul Izzah", email: "nurul@harmoni.my", phone: "+60 19-401 7765" },
  ];
}

export const defaultSettings: Settings = {
  firmName: "Tan & Associates PLT",
  staffName: "Mei Ling",
  reminderDays: [3, 7, 14],
  channels: { email: true, whatsapp: true },
};

function fileName(label: string) {
  const base = label.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);
  return `${base}.pdf`;
}

export function buildRequest(
  tpl: Template,
  clientId: string,
  opts: { title?: string; dueInDays?: number; createdDaysAgo?: number; lang?: DocRequest["lang"] } = {},
): DocRequest {
  const createdAt = daysFromNow(-(opts.createdDaysAgo ?? 0));
  return {
    id: uid("rq_"),
    token: token(),
    clientId,
    templateId: tpl.id,
    title: opts.title ?? tpl.name,
    dueDate: daysFromNow(opts.dueInDays ?? 14),
    createdAt,
    lang: opts.lang ?? "en",
    remindersSent: 0,
    items: tpl.items.map<RequestItem>((t) => ({
      id: uid("it_"),
      label: t.label,
      type: t.type,
      help: t.help,
      required: t.required,
      status: "pending",
      files: [],
    })),
    events: [{ id: uid("ev_"), at: createdAt, actor: "firm", text: `Request "${opts.title ?? tpl.name}" sent` }],
  };
}

function fill(req: DocRequest, statuses: ItemStatus[], clientName: string) {
  req.items.forEach((it, i) => {
    const s = statuses[i] ?? "pending";
    it.status = s;
    if (s === "pending") return;
    const at = daysFromNow(-Math.max(0, statuses.length - i) / 3);
    if (it.type === "file") {
      it.files = [{ id: uid("f_"), name: fileName(it.label), size: 180_000 + i * 37_000, mime: "application/pdf", uploadedAt: at, demo: true }];
    } else if (it.type === "yesno") it.value = "No";
    else if (it.type === "date") it.value = "2026-06-30";
    else it.value = "Nothing unusual this month.";
    req.events.push({ id: uid("ev_"), at, actor: "client", text: `${clientName} submitted "${it.label}"` });
    if (s === "approved") req.events.push({ id: uid("ev_"), at, actor: "firm", text: `Approved "${it.label}"` });
    if (s === "rejected") {
      it.rejectReason = "Statement for June is missing. Please upload all 12 months.";
      req.events.push({ id: uid("ev_"), at, actor: "firm", text: `Rejected "${it.label}": ${it.rejectReason}` });
    }
  });
  req.events.sort((a, b) => a.at.localeCompare(b.at));
}

export function seedRequests(templates: Template[], clients: Client[]): DocRequest[] {
  const t = Object.fromEntries(templates.map((x) => [x.id, x]));
  const name = (id: string) => clients.find((c) => c.id === id)!.contactName;

  const r1 = buildRequest(t.tpl_audit, "c1", { title: "FY2026 audit PBC list", dueInDays: 9, createdDaysAgo: 12 });
  fill(r1, ["approved", "approved", "submitted", "approved", "submitted", "pending", "pending", "approved", "submitted", "pending"], name("c1"));
  r1.remindersSent = 2;
  r1.token = "demo"; // fixed so the landing page can link straight to a client view

  const r2 = buildRequest(t.tpl_monthly, "c2", { title: "November 2026 bookkeeping", dueInDays: -3, createdDaysAgo: 18, lang: "zh" });
  fill(r2, ["approved", "rejected", "pending", "pending", "pending"], name("c2"));
  r2.remindersSent = 3;

  const r3 = buildRequest(t.tpl_tax, "c3", { title: "YA2026 Form C pack", dueInDays: 21, createdDaysAgo: 4 });
  fill(r3, ["approved", "approved", "approved", "approved", "approved"], name("c3"));

  const r4 = buildRequest(t.tpl_ssm, "c4", { title: "Company secretarial onboarding", dueInDays: 5, createdDaysAgo: 2 });
  fill(r4, ["submitted", "pending", "submitted", "pending", "submitted", "pending"], name("c4"));

  const r5 = buildRequest(t.tpl_monthly, "c5", { title: "November 2026 bookkeeping", dueInDays: 2, createdDaysAgo: 9, lang: "ms" });
  r5.remindersSent = 1;

  const r6 = buildRequest(t.tpl_audit, "c6", { title: "FY2026 audit PBC list", dueInDays: 30, createdDaysAgo: 1 });
  fill(r6, ["submitted", "submitted"], name("c6"));

  for (const r of [r1, r2, r5]) {
    for (let i = 0; i < r.remindersSent; i++) {
      r.events.push({ id: uid("ev_"), at: daysFromNow(-(r.remindersSent - i) * 3), actor: "system", text: "Reminder sent by email and WhatsApp" });
    }
    r.events.sort((a, b) => a.at.localeCompare(b.at));
  }
  return [r1, r2, r3, r4, r5, r6];
}
