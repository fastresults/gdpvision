import { CheckCircle2, FileCheck2, Lock, ShieldCheck, Users } from "lucide-react";

/**
 * Light-mode briefing visuals rendered on `/vault?present=1` for the guided tour.
 * Every illustrative figure or timing is explicitly labelled "Illustrative".
 */

export function VaultWorryContrast() {
  return (
    <div
      data-tour-anchor="vault-contrast-worry"
      className="mt-8 grid gap-4 rounded-md border border-line-200 bg-paper-50 p-5 sm:grid-cols-2"
    >
      <div className="rounded border border-line-200 bg-paper-0 p-4">
        <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.16em] text-ink-500">
          <span>Before · Scattered records</span>
          <span>Illustrative</span>
        </div>
        <ul className="mt-3 space-y-2 text-[14px] text-ink-700">
          <li>• Ministry files trapped in separate silos</li>
          <li>• Ad-hoc spreadsheets sent by email or USB</li>
          <li>• Weeks of delay—or sensitive data left unused</li>
        </ul>
      </div>
      <div className="rounded border-2 border-gold-500 bg-paper-0 p-4">
        <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.16em] text-ink-950">
          <span>With Sovereign Vault</span>
          <span>Government premises</span>
        </div>
        <ul className="mt-3 space-y-2 text-[14px] text-ink-950">
          <li>• Tax, customs, treasury &amp; health analysed locally</li>
          <li>• Computing, storage &amp; local AI under your roof</li>
          <li>• Officials decide every finding that leaves</li>
        </ul>
      </div>
    </div>
  );
}

export function VaultFlowDiagram() {
  return (
    <div
      data-tour-anchor="vault-flow-diagram"
      className="mt-8 rounded-md border border-line-200 bg-paper-50 p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line-200 pb-3">
        <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink-950">
          How the Sovereign Vault boundary works
        </span>
        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-500">
          Zero private records leave government premises
        </span>
      </div>
      <div className="mt-4 grid gap-4 md:grid-cols-3">
        <div className="rounded border border-ink-950/20 bg-paper-0 p-4">
          <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-600">
            <Lock className="h-3.5 w-3.5 text-ink-950" aria-hidden />
            <span>01 · Stays inside</span>
          </div>
          <div className="mt-2 font-serif text-[19px] text-ink-950">Private national records</div>
          <p className="mt-1.5 text-[13px] leading-relaxed text-ink-700">
            Tax, customs, treasury, registry, health &amp; employment stay encrypted on government
            premises.
          </p>
        </div>
        <div className="rounded border border-ink-950/20 bg-paper-0 p-4">
          <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-600">
            <ShieldCheck className="h-3.5 w-3.5 text-ink-950" aria-hidden />
            <span>02 · Comes in</span>
          </div>
          <div className="mt-2 font-serif text-[19px] text-ink-950">Public &amp; global data</div>
          <p className="mt-1.5 text-[13px] leading-relaxed text-ink-700">
            IMF, World Bank, regional benchmarks &amp; Second Brain 2.0 join locally for analysis.
          </p>
        </div>
        <div className="rounded border-2 border-gold-500 bg-paper-0 p-4">
          <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-950">
            <FileCheck2 className="h-3.5 w-3.5 text-gold-500" aria-hidden />
            <span>03 · Approved out</span>
          </div>
          <div className="mt-2 font-serif text-[19px] text-ink-950">Signed findings only</div>
          <p className="mt-1.5 text-[13px] leading-relaxed text-ink-700">
            Privacy-checked aggregate findings released only after 2 named officials approve.
          </p>
        </div>
      </div>
    </div>
  );
}

const APPROVAL_STEPS = [
  { step: "01", label: "Request", detail: "Official submits approved question" },
  { step: "02", label: "Local analysis", detail: "Runs on government premises" },
  { step: "03", label: "Privacy check", detail: "No individual records exposed" },
  { step: "04", label: "Two signatures", detail: "Data custodian + second official" },
  { step: "05", label: "Traceable release", detail: "Joins Second Brain 2.0 with source" },
];

export function VaultApprovalTimeline() {
  return (
    <div
      data-tour-anchor="vault-approval-timeline"
      className="mt-8 rounded-md border border-line-200 bg-paper-50 p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line-200 pb-3">
        <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink-950">
          Approval &amp; release gate
        </span>
        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-500">
          Tamper-resistant audit record · Illustrative flow
        </span>
      </div>
      <ol className="mt-4 grid gap-3 sm:grid-cols-5">
        {APPROVAL_STEPS.map((item) => (
          <li key={item.step} className="rounded border border-line-200 bg-paper-0 p-3">
            <div className="flex items-center justify-between font-mono text-[10px] text-ink-500">
              <span>{item.step}</span>
              <CheckCircle2 className="h-3.5 w-3.5 text-signal-positive" aria-hidden />
            </div>
            <div className="mt-1.5 text-[14px] font-medium text-ink-950">{item.label}</div>
            <div className="mt-1 text-[12px] leading-snug text-ink-600">{item.detail}</div>
          </li>
        ))}
      </ol>
    </div>
  );
}

const ADMIN_ROLES = [
  { role: "Finance", benefit: "Checks fiscal headroom & spending results with live scenario modelling." },
  { role: "Line ministries", benefit: "Spots delivery delays early without exposing private citizen files." },
  { role: "Statistics office", benefit: "Protects confidentiality while making national records more useful." },
  { role: "Investment agency", benefit: "Answers investor due-diligence questions with traceable facts." },
  { role: "Cabinet & press", benefit: "Enters decisions aligned on one trusted record and briefs clearly." },
];

export function VaultRolesStrip() {
  return (
    <div
      data-tour-anchor="vault-roles-strip"
      className="mt-8 rounded-md border border-line-200 bg-paper-50 p-5"
    >
      <div className="flex items-center gap-2 border-b border-line-200 pb-3 font-mono text-[11px] uppercase tracking-[0.18em] text-ink-950">
        <Users className="h-3.5 w-3.5" aria-hidden />
        <span>How every desk in your administration benefits</span>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {ADMIN_ROLES.map((item) => (
          <div key={item.role} className="rounded border border-line-200 bg-paper-0 p-3.5">
            <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-950">
              {item.role}
            </div>
            <p className="mt-2 text-[13px] leading-snug text-ink-700">{item.benefit}</p>
          </div>
        ))}
      </div>
    </div>
  );
}