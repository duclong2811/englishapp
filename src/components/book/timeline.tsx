import type { Diagram } from "@/lib/content/book";

const W = 640;
const LEFT = 56;
const RIGHT = 584;
const AXIS = 176;
const x = (p: number) => LEFT + ((p + 1) / 2) * (RIGHT - LEFT);

/** A past–now–future line with points, spans and repeated actions, drawn with the page's colours. */
export function DiagramView({ diagram }: { diagram: Diagram }) {
  const { events } = diagram;
  const rowY = (i: number) => AXIS - 40 - (events.length - 1 - i) * 56;
  const top = rowY(0) - 44;
  return (
    <figure className="my-5 rounded-2xl border border-line bg-sheet p-3 sm:p-4">
      <svg viewBox={`0 ${top} ${W} ${AXIS + 44 - top}`} role="img" aria-label={diagram.caption} className="h-auto w-full text-ink-soft">
        {/* now */}
        <line x1={x(0)} x2={x(0)} y1={top + 8} y2={AXIS + 8} stroke="var(--accent)" strokeWidth="2" strokeDasharray="4 5" />
        {/* axis */}
        <line x1={24} x2={W - 24} y1={AXIS} y2={AXIS} stroke="currentColor" strokeWidth="2" />
        <path d={`M${W - 24} ${AXIS} l-10 -6 v12 z`} fill="currentColor" />
        <text x={LEFT} y={AXIS + 32} fontSize="21" fill="currentColor" textAnchor="middle">
          Quá khứ
        </text>
        <text x={x(0)} y={AXIS + 32} fontSize="21" fontWeight="700" fill="var(--accent)" textAnchor="middle">
          Bây giờ
        </text>
        <text x={RIGHT} y={AXIS + 32} fontSize="21" fill="currentColor" textAnchor="middle">
          Tương lai
        </text>
        {events.map((e, i) => {
          const y = rowY(i);
          const from = x(e.from);
          const to = x(e.to ?? e.from);
          const mid = (from + to) / 2;
          const label = (
            <text x={mid} y={y - 16} fontSize="22" fontWeight="600" fill="var(--ink)" textAnchor="middle">
              {e.label}
            </text>
          );
          if (e.kind === "point") {
            return (
              <g key={i}>
                <line x1={from} x2={from} y1={y} y2={AXIS} stroke="var(--accent)" strokeWidth="1.5" strokeOpacity="0.5" />
                <circle cx={from} cy={y} r="9" fill="var(--accent)" />
                {label}
              </g>
            );
          }
          if (e.kind === "repeat") {
            const n = Math.max(3, Math.round((to - from) / 40));
            return (
              <g key={i}>
                {Array.from({ length: n }, (_, k) => {
                  const cx = from + ((to - from) * k) / (n - 1);
                  return <path key={k} d={`M${cx - 5} ${y - 5} l10 10 m0 -10 l-10 10`} stroke="var(--accent)" strokeWidth="2.5" strokeLinecap="round" />;
                })}
                {label}
              </g>
            );
          }
          return (
            <g key={i}>
              <rect x={Math.min(from, to)} y={y - 6} width={Math.max(8, Math.abs(to - from))} height="12" rx="6" fill="var(--accent)" fillOpacity="0.85" />
              {label}
            </g>
          );
        })}
      </svg>
      <figcaption className="mt-2 text-sm text-ink-soft text-pretty">{diagram.caption}</figcaption>
    </figure>
  );
}
