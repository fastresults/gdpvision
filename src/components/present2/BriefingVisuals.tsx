import {
  COMMS_RINGS,
  CRISIS_PLAYBOOK,
  FDI_PIPELINE,
  LOAN_STANDARDS,
  OUTWARD_PLATFORMS,
  SIGNAL_PRIORITIES,
} from "@/lib/present2/chapters";

export function CrisisPlaybookView() {
  return (
    <ol className="grid gap-4 md:grid-cols-5">
      {CRISIS_PLAYBOOK.map((item) => (
        <li
          key={item.step}
          className="flex flex-col rounded-lg border border-line-200 bg-paper-0 p-4"
        >
          <div className="flex items-baseline justify-between">
            <span className="font-mono text-xs font-semibold text-ink-500">
              {item.step}
            </span>
            <span className="text-xs text-ink-500">{item.window}</span>
          </div>
          <h3 className="mt-2 text-base font-semibold text-ink-950">
            {item.phase}
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-ink-700">
            {item.action}
          </p>
        </li>
      ))}
    </ol>
  );
}

export function FdiPipelineView() {
  return (
    <div className="grid gap-4 md:grid-cols-4">
      {FDI_PIPELINE.map((step, i) => (
        <div
          key={step.stage}
          className="relative rounded-lg border border-line-200 bg-paper-0 p-5"
        >
          <div className="flex items-center justify-between">
            <span
              className="font-mono text-xs font-semibold"
              style={{ color: "var(--sector-07)" }}
            >
              STAGE {step.stage}
            </span>
            <span className="font-mono text-xs text-ink-400">
              {i + 1} / {FDI_PIPELINE.length}
            </span>
          </div>
          <h3 className="mt-2 text-base font-semibold text-ink-950">
            {step.label}
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-ink-700">
            {step.detail}
          </p>
        </div>
      ))}
    </div>
  );
}

export function LoanStandardsView() {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {LOAN_STANDARDS.map((group) => (
        <div
          key={group.institution}
          className="rounded-lg border border-line-200 bg-paper-0 p-5"
        >
          <h3 className="text-base font-semibold text-ink-950">
            {group.institution}
          </h3>
          <ul className="mt-3 space-y-2.5">
            {group.checks.map((check) => (
              <li
                key={check}
                className="flex gap-2.5 text-sm leading-relaxed text-ink-700"
              >
                <span
                  aria-hidden
                  className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-ink-900"
                />
                <span>{check}</span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

export function CommsRingsView() {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-3">
        {COMMS_RINGS.map((r, idx) => (
          <div
            key={r.ring}
            className="rounded-lg border border-line-200 bg-paper-0 p-5"
          >
            <div className="flex items-center justify-between">
              <span
                className="font-mono text-xs font-semibold uppercase tracking-wider"
                style={{ color: "var(--sector-04)" }}
              >
                Ring {idx + 1} · {r.ring}
              </span>
            </div>
            <div className="mt-2 text-sm font-medium text-ink-950">
              {r.audience}
            </div>
            <p className="mt-2 text-sm leading-relaxed text-ink-700">
              {r.focus}
            </p>
          </div>
        ))}
      </div>

      <div className="rounded-lg border border-line-200 bg-paper-50 p-4">
        <div className="text-xs font-medium uppercase tracking-wider text-ink-500">
          Narrator signal priority tiers
        </div>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {SIGNAL_PRIORITIES.map((tier) => (
            <div
              key={tier.level}
              className="rounded-md border border-line-200 bg-paper-0 p-3"
            >
              <div className="flex items-baseline gap-2">
                <span className="font-mono text-xs font-bold text-ink-950">
                  {tier.level}
                </span>
                <span className="text-xs font-medium text-ink-800">
                  {tier.label}
                </span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-ink-600">
                {tier.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function OutwardPlatformsView() {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {OUTWARD_PLATFORMS.map((p) => (
        <div
          key={p.name}
          className="rounded-lg border border-line-200 bg-paper-0 p-5"
        >
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="text-base font-semibold text-ink-950">{p.name}</h3>
            <span
              className="font-mono text-xs font-medium"
              style={{ color: "var(--sector-10)" }}
            >
              {p.tag}
            </span>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-ink-700">
            {p.summary}
          </p>
        </div>
      ))}
    </div>
  );
}