import Link from "next/link";
import { Bell, CheckCircle2, FolderDown, Languages, Link2, ListChecks, ShieldCheck, MessageCircle } from "lucide-react";
import { Logo } from "@/components/ui";

const features = [
  { icon: Link2, title: "One link per client", body: "No logins or passwords for your clients. They open the link, see their checklist and upload." },
  { icon: MessageCircle, title: "WhatsApp and email reminders", body: "Automatic nudges on the days you choose. They stop the moment everything is in." },
  { icon: ListChecks, title: "Templates for local work", body: "Audit PBC lists, monthly bookkeeping, Form C, SSM onboarding. Send one to 40 clients at once." },
  { icon: CheckCircle2, title: "Review item by item", body: "Approve what's right. Send back what isn't, with a note the client sees straight away." },
  { icon: Languages, title: "English, Malay and Chinese", body: "Clients choose the language of their upload page. Your team works in one dashboard." },
  { icon: FolderDown, title: "Everything in one zip", body: "Download a client's whole pack, foldered by checklist item, with a full audit trail." },
];

const plans = [
  { name: "Solo", price: "RM79", users: "1 staff user", points: ["Unlimited requests", "All templates", "Email reminders"] },
  {
    name: "Team",
    price: "RM199",
    users: "5 staff users",
    points: ["Everything in Solo", "WhatsApp reminders", "Firm branding", "Cloud-drive sync"],
    featured: true,
  },
  { name: "Firm", price: "RM399", users: "15 staff users", points: ["Everything in Team", "AI checks on uploads", "Priority support"] },
];

export default function Home() {
  return (
    <div className="flex-1 bg-white">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
        <Logo />
        <nav className="flex items-center gap-2 text-sm">
          <a href="#pricing" className="hidden px-3 py-2 text-slate-600 hover:text-slate-900 sm:inline">
            Pricing
          </a>
          <Link href="/app/" className="rounded-lg bg-brand-600 px-3.5 py-2 font-medium text-white hover:bg-brand-700">
            Open the demo
          </Link>
        </nav>
      </header>

      <section className="mx-auto grid max-w-6xl items-center gap-12 px-5 pt-10 pb-20 lg:grid-cols-2">
        <div>
          <p className="inline-flex rounded-full bg-brand-50 px-3 py-1 text-xs font-medium text-brand-700">
            For accounting, audit and company-secretarial firms
          </p>
          <h1 className="mt-5 text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl">
            Collect every client document without chasing.
          </h1>
          <p className="mt-5 max-w-xl text-lg text-slate-600">
            Send each client one link with their checklist. DocsGather reminds them on WhatsApp and email until it&apos;s done,
            and puts every file where your team can review it.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/app/" className="rounded-lg bg-brand-600 px-5 py-3 font-medium text-white shadow-sm hover:bg-brand-700">
              Try the firm dashboard
            </Link>
            <Link
              href="/r/?t=demo"
              className="rounded-lg px-5 py-3 font-medium text-slate-800 ring-1 ring-slate-300 hover:bg-slate-50"
            >
              See what clients see
            </Link>
          </div>
          <p className="mt-4 text-sm text-slate-500">Flat pricing. Unlimited requests on every plan.</p>
        </div>

        <div className="rounded-2xl bg-[#f4f6f5] p-5 ring-1 ring-slate-200">
          <div className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
            <p className="text-xs text-slate-500">Document request from Tan &amp; Associates PLT</p>
            <p className="mt-1 font-semibold">FY2026 audit PBC list</p>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
              <div className="h-full w-[70%] rounded-full bg-brand-600" />
            </div>
            <p className="mt-1.5 text-xs text-slate-500">7 of 10 done</p>
            <ul className="mt-4 space-y-2 text-sm">
              {[
                ["Trial balance as at year end", true],
                ["Bank statements, all accounts, full year", true],
                ["Creditors ageing report", false],
                ["Stock count sheets", false],
              ].map(([label, done]) => (
                <li key={label as string} className="flex items-center gap-2 rounded-lg px-3 py-2 ring-1 ring-slate-200">
                  {done ? (
                    <CheckCircle2 size={17} className="text-brand-600" />
                  ) : (
                    <span className="h-[17px] w-[17px] rounded-full border-2 border-slate-300" />
                  )}
                  <span className={done ? "text-slate-500" : ""}>{label}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="mt-4 ml-auto w-4/5 rounded-xl rounded-tr-none bg-[#dcf3e4] p-3 text-sm text-slate-800 shadow-sm">
            <span className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
              <Bell size={12} /> WhatsApp reminder
            </span>
            Hi Aisyah, 3 items are still needed for your FY2026 audit. Upload here, no login needed.
          </div>
        </div>
      </section>

      <section className="border-y border-slate-100 bg-[#f7f8f7] py-20">
        <div className="mx-auto max-w-6xl px-5">
          <h2 className="text-3xl font-semibold tracking-tight">How it works</h2>
          <ol className="mt-8 grid gap-6 md:grid-cols-3">
            {[
              ["Pick a checklist", "Start from a ready-made template or build your own in minutes."],
              ["Send to your clients", "Each client gets a private link by WhatsApp or email. Send to one client or forty."],
              ["Review and download", "Approve or send back each item, then download the complete pack."],
            ].map(([title, body], i) => (
              <li key={title} className="rounded-xl bg-white p-6 ring-1 ring-slate-200">
                <span className="text-sm font-semibold text-brand-700">Step {i + 1}</span>
                <h3 className="mt-2 text-lg font-semibold">{title}</h3>
                <p className="mt-1.5 text-slate-600">{body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-20">
        <h2 className="text-3xl font-semibold tracking-tight">Built for how Malaysian firms actually work</h2>
        <div className="mt-10 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {features.map(({ icon: Icon, title, body }) => (
            <div key={title}>
              <Icon className="text-brand-600" size={22} />
              <h3 className="mt-3 font-semibold">{title}</h3>
              <p className="mt-1 text-slate-600">{body}</p>
            </div>
          ))}
        </div>
        <div className="mt-12 flex gap-3 rounded-xl bg-[#f7f8f7] p-5 ring-1 ring-slate-200">
          <ShieldCheck className="shrink-0 text-brand-700" />
          <p className="text-slate-600">
            <span className="font-medium text-slate-900">Security built in.</span> Encrypted storage in Singapore, expiring
            links, a log of every view and download, and retention rules you control. Designed with PDPA in mind.
          </p>
        </div>
      </section>

      <section id="pricing" className="border-t border-slate-100 bg-[#f7f8f7] py-20">
        <div className="mx-auto max-w-6xl px-5">
          <h2 className="text-3xl font-semibold tracking-tight">Simple pricing</h2>
          <p className="mt-2 text-slate-600">Per firm, per month. Unlimited requests and clients on every plan. 2 months free yearly.</p>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {plans.map((p) => (
              <div
                key={p.name}
                className={`rounded-2xl bg-white p-6 ${p.featured ? "ring-2 ring-brand-500" : "ring-1 ring-slate-200"}`}
              >
                <h3 className="font-semibold">{p.name}</h3>
                <p className="mt-3">
                  <span className="text-4xl font-semibold tracking-tight">{p.price}</span>
                  <span className="text-slate-500"> / month</span>
                </p>
                <p className="mt-1 text-sm text-slate-500">{p.users}</p>
                <ul className="mt-5 space-y-2 text-sm">
                  {p.points.map((pt) => (
                    <li key={pt} className="flex gap-2">
                      <CheckCircle2 size={17} className="shrink-0 text-brand-600" /> {pt}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-8 text-sm text-slate-500">
        <Logo className="text-slate-700" />
        <span>Prototype. Demo data stays in your browser.</span>
      </footer>
    </div>
  );
}
