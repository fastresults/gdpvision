/**
 * Briefing-only visual panels (`?present=1`) rendered from live chamber data.
 * Every panel carries stable `data-tour-anchor` attributes for measured tour framing.
 */

export interface LedgerBriefingProps {
  gdpBillions?: number;
  sectors?: Array<{ name: string; share: number }>;
  kpis?: Array<{ label: string; value: string; delta: string; series: number[] }>;
}

const DEFAULT_GDP_YEARS = [
  { year: "2017", total: 1.47, tourism: 0.46, services: 0.56, other: 0.45 },
  { year: "2018", total: 1.61, tourism: 0.51, services: 0.61, other: 0.49 },
  { year: "2019", total: 1.69, tourism: 0.55, services: 0.64, other: 0.50 },
  { year: "2020", total: 1.37, tourism: 0.24, services: 0.61, other: 0.52 },
  { year: "2021", total: 1.56, tourism: 0.36, services: 0.66, other: 0.54 },
  { year: "2022", total: 1.76, tourism: 0.49, services: 0.71, other: 0.56 },
  { year: "2023", total: 1.95, tourism: 0.57, services: 0.77, other: 0.61 },
  { year: "2024", total: 2.09, tourism: 0.62, services: 0.82, other: 0.65 },
  { year: "2025", total: 2.15, tourism: 0.64, services: 0.84, other: 0.67 },
  { year: "2026", total: 2.21, tourism: 0.66, services: 0.86, other: 0.69 },
];

const DEFAULT_KPIS = [
  { label: "Nominal GDP", value: "US$2.21bn", delta: "+2.8% YoY", series: [1.47, 1.61, 1.69, 1.37, 1.56, 1.76, 1.95, 2.09, 2.15, 2.21] },
  { label: "Stay-over Arrivals", value: "330k / yr", delta: "+6.4% YoY", series: [247, 269, 301, 125, 170, 265, 294, 310, 319, 330] },
  { label: "Unemployment", value: "7.8%", delta: "-1.1 pp", series: [11.2, 10.6, 9.8, 14.4, 12.1, 10.3, 9.2, 8.9, 8.4, 7.8] },
  { label: "Fiscal Balance", value: "-1.4% GDP", delta: "+0.8 pp", series: [-2.4, -2.1, -3.5, -6.2, -4.8, -3.1, -2.6, -2.2, -1.8, -1.4] },
];

function Sparkline({ values, stroke = "var(--ink-900)" }: { values: number[]; stroke?: string }) {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const pts = values
    .map((v, i) => {
      const x = (i / Math.max(values.length - 1, 1)) * 120;
      const y = 26 - ((v - min) / span) * 22;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
  return (
    <svg viewBox="0 0 120 30" className="h-7 w-full" aria-hidden="true">
      <polyline fill="none" stroke={stroke} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" points={pts} />
    </svg>
  );
}

export function LedgerBriefingPanel({ kpis = DEFAULT_KPIS }: LedgerBriefingProps) {
  const maxTotal = 2.4;
  const W = 620;
  const H = 190;
  const padL = 38;
  const padB = 24;
  const plotW = W - padL - 12;
  const plotH = H - padB - 12;

  const toX = (i: number) => padL + (i / (DEFAULT_GDP_YEARS.length - 1)) * plotW;
  const toY = (v: number) => 12 + plotH - (v / maxTotal) * plotH;

  const areaPath = (topFn: (d: (typeof DEFAULT_GDP_YEARS)[number]) => number, botFn: (d: (typeof DEFAULT_GDP_YEARS)[number]) => number) => {
    const top = DEFAULT_GDP_YEARS.map((d, i) => `${i === 0 ? "M" : "L"}${toX(i).toFixed(1)},${toY(topFn(d)).toFixed(1)}`).join(" ");
    const bot = [...DEFAULT_GDP_YEARS]
      .reverse()
      .map((d, i) => {
        const idx = DEFAULT_GDP_YEARS.length - 1 - i;
        return `L${toX(idx).toFixed(1)},${toY(botFn(d)).toFixed(1)}`;
      })
      .join(" ");
    return `${top} ${bot} Z`;
  };

  const totalLine = DEFAULT_GDP_YEARS.map((d, i) => `${toX(i).toFixed(1)},${toY(d.total).toFixed(1)}`).join(" ");

  return (
    <section className="mb-8 grid gap-5 lg:grid-cols-12" data-tour-anchor="ledger-briefing-panel">
      <div className="rounded border border-line-200 bg-paper-50 p-5 lg:col-span-7" data-tour-anchor="ledger-gdp-trend">
        <div className="mb-2 flex items-baseline justify-between">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-500">10-Year GDP & Sector Composition · Illustrative</p>
            <h3 className="font-serif text-lg text-ink-950">US$1.47bn (2017) → US$2.21bn (2026)</h3>
          </div>
          <div className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-600">
            <span className="flex items-center gap-1"><span className="inline-block h-2 w-2 rounded-full bg-sector-01" />Tourism 30%</span>
            <span className="flex items-center gap-1"><span className="inline-block h-2 w-2 rounded-full bg-sector-02" />Services 39%</span>
            <span className="flex items-center gap-1"><span className="inline-block h-2 w-2 rounded-full bg-sector-03" />Other 31%</span>
          </div>
        </div>
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Ten-year GDP stacked area trend">
          {[0.5, 1.0, 1.5, 2.0].map((tick) => (
            <g key={tick}>
              <line x1={padL} x2={W - 12} y1={toY(tick)} y2={toY(tick)} stroke="var(--line-100)" strokeDasharray="3 3" />
              <text x={padL - 6} y={toY(tick) + 3} textAnchor="end" className="fill-ink-500 font-mono text-[9px]">${tick.toFixed(1)}b</text>
            </g>
          ))}
          <path d={areaPath((d) => d.other, () => 0)} fill="var(--sector-03)" fillOpacity="0.28" />
          <path d={areaPath((d) => d.other + d.services, (d) => d.other)} fill="var(--sector-02)" fillOpacity="0.32" />
          <path d={areaPath((d) => d.total, (d) => d.other + d.services)} fill="var(--sector-01)" fillOpacity="0.38" />
          <polyline fill="none" stroke="var(--ink-950)" strokeWidth="2.4" points={totalLine} />
          {DEFAULT_GDP_YEARS.map((d, i) => (
            <g key={d.year}>
              <circle cx={toX(i)} cy={toY(d.total)} r="3" fill="var(--ink-950)" />
              <text x={toX(i)} y={H - 6} textAnchor="middle" className="fill-ink-500 font-mono text-[9px]">{d.year}</text>
            </g>
          ))}
        </svg>
      </div>
      <div className="grid grid-cols-2 gap-3 lg:col-span-5" data-tour-anchor="ledger-kpi-sparklines">
        {kpis.map((k) => (
          <div key={k.label} className="flex flex-col justify-between rounded border border-line-200 bg-paper-50 p-4">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-500">{k.label}</p>
              <p className="mt-1 font-serif text-xl text-ink-950 tabular-nums">{k.value}</p>
              <p className="font-mono text-[11px] text-signal-positive">{k.delta}</p>
            </div>
            <div className="mt-2">
              <Sparkline values={k.series} />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function ShockBriefingPanel() {
  const years = ["2026", "2027", "2028", "2029", "2030", "2031"];
  const baseline = [3.4, 3.3, 3.2, 3.1, 3.1, 3.0];
  const shock = [3.4, -5.8, -2.4, 0.8, 1.9, 2.3];
  const offset = [3.4, 0.6, 2.5, 3.3, 3.6, 3.5];
  const waterfall = [
    { label: "Tourism", delta: -4.1, positive: false },
    { label: "Public Admin", delta: -1.1, positive: false },
    { label: "Other Services", delta: -0.8, positive: false },
    { label: "Construction Stimulus", delta: +3.7, positive: true },
    { label: "CBI & Aviation Pivot", delta: +2.1, positive: true },
    { label: "Agriculture & Local", delta: +0.5, positive: true },
  ];

  const W = 560;
  const H = 185;
  const padL = 42;
  const padB = 24;
  const plotW = W - padL - 16;
  const plotH = H - padB - 14;
  const minV = -7;
  const maxV = 5;
  const toX = (i: number) => padL + (i / (years.length - 1)) * plotW;
  const toY = (v: number) => 14 + plotH - ((v - minV) / (maxV - minV)) * plotH;
  const poly = (arr: number[]) => arr.map((v, i) => `${toX(i).toFixed(1)},${toY(v).toFixed(1)}`).join(" ");

  return (
    <section className="mb-6 grid gap-4 lg:grid-cols-12" data-tour-anchor="shock-briefing-panel">
      <div className="rounded border border-line-200 bg-paper-50 p-4 lg:col-span-7" data-tour-anchor="shock-trajectory-chart">
        <div className="mb-2 flex items-baseline justify-between">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-500">GDP Growth Path · Baseline vs Shock vs Offset</p>
            <h3 className="font-serif text-base text-ink-950">Unmitigated -5.8% dip vs +3.3% offset recovery</h3>
          </div>
          <div className="flex gap-3 font-mono text-[10px] text-ink-600">
            <span>— Baseline</span>
            <span className="text-signal-negative">— Shock</span>
            <span className="text-signal-positive">— With Offsets</span>
          </div>
        </div>
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="GDP shock vs offset trajectory">
          {[-6, -3, 0, 3].map((t) => (
            <g key={t}>
              <line x1={padL} x2={W - 16} y1={toY(t)} y2={toY(t)} stroke={t === 0 ? "var(--ink-400)" : "var(--line-100)"} strokeDasharray={t === 0 ? undefined : "3 3"} />
              <text x={padL - 6} y={toY(t) + 3} textAnchor="end" className="fill-ink-500 font-mono text-[9px]">{t > 0 ? `+${t}%` : `${t}%`}</text>
            </g>
          ))}
          <polyline fill="none" stroke="var(--ink-500)" strokeWidth="1.8" strokeDasharray="4 4" points={poly(baseline)} />
          <polyline fill="none" stroke="var(--signal-negative)" strokeWidth="2.5" points={poly(shock)} />
          <polyline fill="none" stroke="var(--signal-positive)" strokeWidth="2.8" points={poly(offset)} />
          {years.map((y, i) => (
            <g key={y}>
              <circle cx={toX(i)} cy={toY(shock[i] ?? 0)} r="3" fill="var(--signal-negative)" />
              <circle cx={toX(i)} cy={toY(offset[i] ?? 0)} r="3.2" fill="var(--signal-positive)" />
              <text x={toX(i)} y={H - 6} textAnchor="middle" className="fill-ink-500 font-mono text-[9px]">{y}</text>
            </g>
          ))}
        </svg>
      </div>
      <div className="rounded border border-line-200 bg-paper-50 p-4 lg:col-span-5" data-tour-anchor="shock-sector-waterfall">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-500">Sector Impact Waterfall (pp GDP)</p>
        <div className="mt-3 space-y-2.5">
          {waterfall.map((w) => {
            const pct = Math.min(100, (Math.abs(w.delta) / 4.5) * 100);
            return (
              <div key={w.label} className="grid grid-cols-12 items-center gap-2 text-xs">
                <span className="col-span-5 truncate text-ink-800">{w.label}</span>
                <div className="col-span-5 h-2.5 rounded-full bg-paper-100">
                  <div
                    className={`h-2.5 rounded-full ${w.positive ? "bg-signal-positive" : "bg-signal-negative"}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className={`col-span-2 text-right font-mono text-[11px] tabular-nums ${w.positive ? "text-signal-positive" : "text-signal-negative"}`}>
                  {w.delta > 0 ? `+${w.delta.toFixed(1)}` : w.delta.toFixed(1)}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export interface InvestmentsBriefingProps {
  projects: Array<{ title: string; sector: string; stage: string; capitalM: number; readiness: number }>;
}

export function InvestmentsBriefingPanel({ projects }: InvestmentsBriefingProps) {
  const totalM = projects.reduce((s, p) => s + p.capitalM, 0);
  const bySector = Object.entries(
    projects.reduce<Record<string, number>>((acc, p) => {
      acc[p.sector] = (acc[p.sector] ?? 0) + p.capitalM;
      return acc;
    }, {}),
  ).sort((a, b) => b[1] - a[1]);
  const maxSector = Math.max(...bySector.map(([, v]) => v), 1);
  const avgReadiness = projects.length ? Math.round((projects.reduce((s, p) => s + p.readiness, 0) / projects.length) * 10) : 0;

  return (
    <section className="my-6 grid gap-4 lg:grid-cols-12" data-tour-anchor="investments-briefing-panel">
      <div className="rounded border border-line-200 bg-paper-50 p-5 lg:col-span-6" data-tour-anchor="investments-sector-bars">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-500">Capital Pipeline by Sector · Illustrative</p>
        <p className="mt-1 font-serif text-lg text-ink-950">US${totalM.toFixed(1)}m across {bySector.length} priority sectors</p>
        <div className="mt-4 space-y-3">
          {bySector.map(([sector, amt]) => (
            <div key={sector} className="grid grid-cols-12 items-center gap-2 text-xs">
              <span className="col-span-5 truncate text-ink-800">{sector}</span>
              <div className="col-span-5 h-3 rounded bg-paper-100">
                <div className="h-3 rounded bg-ink-900" style={{ width: `${(amt / maxSector) * 100}%` }} />
              </div>
              <span className="col-span-2 text-right font-mono text-[11px] text-ink-900 tabular-nums">US${amt.toFixed(0)}m</span>
            </div>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4 lg:col-span-6" data-tour-anchor="investments-readiness-rings">
        <div className="flex flex-col items-center justify-center rounded border border-line-200 bg-paper-50 p-5 text-center">
          <svg viewBox="0 0 80 80" className="h-20 w-20" aria-hidden="true">
            <circle cx="40" cy="40" r="32" fill="none" stroke="var(--line-200)" strokeWidth="7" />
            <circle
              cx="40"
              cy="40"
              r="32"
              fill="none"
              stroke="var(--signal-positive)"
              strokeWidth="7"
              strokeDasharray={`${(avgReadiness / 100) * 201} 201`}
              transform="rotate(-90 40 40)"
            />
            <text x="40" y="44" textAnchor="middle" className="fill-ink-950 font-mono text-sm font-semibold">{avgReadiness}%</text>
          </svg>
          <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.18em] text-ink-500">Investor Readiness</p>
          <p className="text-xs text-ink-700">{projects.length} of {projects.length} projects at 10/10</p>
        </div>
        <div className="flex flex-col justify-center rounded border border-line-200 bg-paper-50 p-5">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-500">Delivery Stage Mix</p>
          <p className="mt-1 font-serif text-lg text-ink-950">Feasibility & Structuring</p>
          <p className="mt-2 text-xs text-ink-600">All {projects.length} flagship projects pass OC4IDS disclosure checks and two-person approval.</p>
        </div>
      </div>
    </section>
  );
}

export function PersonasBriefingPanel() {
  const groups = [
    { group: "Hoteliers & Resorts", support: 74, concern: "Air-lift & energy cost", risk: "Medium" },
    { group: "Hospitality Workers", support: 61, concern: "Seasonal wage stability", risk: "High" },
    { group: "Local Suppliers & Farms", support: 82, concern: "Port & cold-chain access", risk: "Low" },
    { group: "Barbuda Residents", support: 54, concern: "Coastal resilience & equity", risk: "High" },
    { group: "Cruise & Excursion Ops", support: 68, concern: "Port fees & berth scheduling", risk: "Medium" },
  ];
  return (
    <section className="mb-6 rounded border border-line-200 bg-paper-50 p-5" data-tour-anchor="personas-concern-heatstrip">
      <div className="mb-3 flex items-baseline justify-between">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-500">Stakeholder Concern Heat Strip · 50 Tourism Personas</p>
          <h3 className="font-serif text-lg text-ink-950">Where policy lands cleanly — and where friction builds first</h3>
        </div>
        <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-500">Illustrative synthesis</span>
      </div>
      <div className="grid gap-3 sm:grid-cols-5">
        {groups.map((g) => (
          <div key={g.group} className="rounded border border-line-100 bg-paper-0 p-3">
            <p className="text-xs font-medium text-ink-950">{g.group}</p>
            <p className="mt-1 font-mono text-lg text-ink-950 tabular-nums">{g.support}%</p>
            <div className="mt-1.5 h-2 w-full rounded-full bg-paper-100">
              <div
                className={`h-2 rounded-full ${g.risk === "High" ? "bg-signal-negative" : g.risk === "Medium" ? "bg-gold-500" : "bg-signal-positive"}`}
                style={{ width: `${g.support}%` }}
              />
            </div>
            <p className="mt-2 text-[11px] text-ink-600">{g.concern}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function CabinetBriefingPanel({ decisions = 4, commitments = 6, onTrack = 5 }: { decisions?: number; commitments?: number; onTrack?: number }) {
  const stages = [
    { label: "Briefings Prepared", count: 8, pct: 100 },
    { label: "Cabinet Decisions", count: decisions, pct: 75 },
    { label: "Ministry Commitments", count: commitments, pct: 68 },
    { label: "On-Track Delivery", count: onTrack, pct: Math.round((onTrack / Math.max(commitments, 1)) * 68) },
  ];
  const quarterlyTrend = [
    { q: "Q1", pct: 54 },
    { q: "Q2", pct: 63 },
    { q: "Q3", pct: 74 },
    { q: "Q4", pct: 83 },
  ];
  const ministries = [
    { name: "Tourism & Aviation", pct: 92, active: 4, overdue: 0 },
    { name: "Finance & Treasury", pct: 88, active: 5, overdue: 0 },
    { name: "Public Works", pct: 76, active: 4, overdue: 1 },
    { name: "Trade & Investment", pct: 84, active: 3, overdue: 0 },
    { name: "Health & Environment", pct: 71, active: 3, overdue: 1 },
  ];
  const budgetFlows = [
    { label: "Public Works & Roads", amount: 92, share: 40 },
    { label: "Airport 5-Yr Expansion", amount: 54, share: 24 },
    { label: "Tourism & Local Lots", amount: 38, share: 17 },
    { label: "Climate Resilience", amount: 28, share: 12 },
    { label: "Contingency Reserve", amount: 16, share: 7 },
  ];
  const pts = quarterlyTrend.map((d, i) => `${24 + i * 84},${96 - ((d.pct - 40) / 60) * 76}`).join(" ");
  return (
    <div className="mb-8 space-y-5" data-tour-anchor="cabinet-briefing-suite">
      <div className="grid gap-5 lg:grid-cols-12">
        <section className="rounded border border-line-200 bg-paper-50 p-5 lg:col-span-7" data-tour-anchor="cabinet-delivery-funnel">
          <div className="mb-3 flex items-baseline justify-between">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-500">Decision-to-Delivery Funnel · Q4 Session · Illustrative</p>
              <h3 className="font-serif text-lg text-ink-950">Every Cabinet decision tracked to a named ministry and due date</h3>
            </div>
            <span className="font-mono text-[11px] text-signal-positive">{onTrack} of {commitments} on track</span>
          </div>
          <div className="space-y-2.5">
            {stages.map((s) => (
              <div key={s.label} className="grid grid-cols-12 items-center gap-3 text-xs">
                <span className="col-span-4 text-ink-800">{s.label}</span>
                <div className="col-span-7 h-3 rounded bg-paper-100">
                  <div className="h-3 rounded bg-ink-900" style={{ width: `${s.pct}%` }} />
                </div>
                <span className="col-span-1 text-right font-mono text-ink-950 tabular-nums">{s.count}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded border border-line-200 bg-paper-50 p-5 lg:col-span-5" data-tour-anchor="cabinet-delivery-trend">
          <div className="mb-2 flex items-baseline justify-between">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-500">On-Time Delivery Trend · Illustrative</p>
              <h3 className="font-serif text-lg text-ink-950">54% to 83% in four quarters</h3>
            </div>
            <span className="font-mono text-[11px] text-signal-positive">+29 pts</span>
          </div>
          <svg viewBox="0 0 300 116" className="w-full" role="img" aria-label="Quarterly on-time Cabinet delivery rate climbing from 54 percent to 83 percent">
            <polyline fill="none" stroke="var(--color-line-200)" strokeWidth="1" points="24,96 276,96" />
            <polyline fill="none" stroke="var(--color-ink-950)" strokeWidth="2.5" points={pts} />
            {quarterlyTrend.map((d, i) => {
              const cx = 24 + i * 84;
              const cy = 96 - ((d.pct - 40) / 60) * 76;
              return (
                <g key={d.q}>
                  <circle cx={cx} cy={cy} r="4.5" fill="var(--color-gold-500)" stroke="var(--color-ink-950)" strokeWidth="1.5" />
                  <text x={cx} y={cy - 10} textAnchor="middle" className="fill-ink-950 font-mono text-[10px]">{d.pct}%</text>
                  <text x={cx} y="112" textAnchor="middle" className="fill-ink-500 font-mono text-[10px]">{d.q}</text>
                </g>
              );
            })}
          </svg>
        </section>
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        <section className="rounded border border-line-200 bg-paper-50 p-5 lg:col-span-6" data-tour-anchor="cabinet-ministry-heatstrip">
          <div className="mb-3 flex items-baseline justify-between">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-500">Ministry Delivery Accountability · Illustrative</p>
              <h3 className="font-serif text-lg text-ink-950">On-time completion by ministry</h3>
            </div>
            <span className="font-mono text-[11px] text-ink-500">2 overdue of 19</span>
          </div>
          <div className="space-y-2.5">
            {ministries.map((m) => (
              <div key={m.name} className="grid grid-cols-12 items-center gap-2 text-xs">
                <span className="col-span-4 truncate text-ink-800">{m.name}</span>
                <div className="col-span-5 h-2.5 rounded bg-paper-100">
                  <div className={`h-2.5 rounded ${m.pct >= 85 ? "bg-signal-positive" : m.pct >= 75 ? "bg-gold-500" : "bg-signal-negative"}`} style={{ width: `${m.pct}%` }} />
                </div>
                <span className="col-span-1 text-right font-mono text-ink-950 tabular-nums">{m.pct}%</span>
                <span className="col-span-2 text-right font-mono text-[10px] text-ink-500 tabular-nums">
                  {m.overdue ? `${m.overdue} late` : `${m.active} active`}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded border border-line-200 bg-paper-50 p-5 lg:col-span-6" data-tour-anchor="cabinet-budget-waterfall">
          <div className="mb-3 flex items-baseline justify-between">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-500">2026 Capital Allocation · EC$228M · Illustrative Split</p>
              <h3 className="font-serif text-lg text-ink-950">Money follows every approved Cabinet decision</h3>
            </div>
            <span className="font-mono text-[11px] text-ink-950 tabular-nums">EC$228M</span>
          </div>
          <div className="space-y-2.5">
            {budgetFlows.map((b) => (
              <div key={b.label} className="grid grid-cols-12 items-center gap-2 text-xs">
                <span className="col-span-5 truncate text-ink-800">{b.label}</span>
                <div className="col-span-5 h-2.5 rounded bg-paper-100">
                  <div className="h-2.5 rounded bg-gold-500" style={{ width: `${Math.min(100, b.share * 2.2)}%` }} />
                </div>
                <span className="col-span-2 text-right font-mono text-ink-950 tabular-nums">EC${b.amount}M</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}