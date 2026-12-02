// A progress ring: green for ready, gold for the part that's documented with proof.
type Props = { value: number; total: number; documented: number; size?: number };

export default function ProgressRing({ value, total, documented, size = 84 }: Props) {
  const stroke = 9;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const ready = total ? value / total : 0;
  const proved = total ? documented / total : 0;

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="shrink-0" aria-hidden="true">
      <g transform={`rotate(-90 ${size / 2} ${size / 2})`}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgb(0 0 0 / 8%)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="var(--brand)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${ready * c} ${c}`}
          style={{ transition: "stroke-dasharray 0.6s ease" }}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="var(--gold)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${proved * c} ${c}`}
          style={{ transition: "stroke-dasharray 0.6s ease" }}
        />
      </g>
      <text x="50%" y="50%" dominantBaseline="central" textAnchor="middle" className="fill-foreground text-lg font-extrabold">
        {value}/{total}
      </text>
    </svg>
  );
}
