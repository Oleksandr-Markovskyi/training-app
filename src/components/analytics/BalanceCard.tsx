import type { Balance } from "@/lib/analytics";

export function BalanceCard({
  balance,
  label,
  frontLabel,
  backLabel,
  upperLabel,
  lowerLabel,
}: {
  balance: Balance;
  label: string;
  frontLabel: string;
  backLabel: string;
  upperLabel: string;
  lowerLabel: string;
}) {
  const rows = [
    { left: frontLabel, leftPct: balance.frontPct, right: backLabel, rightPct: balance.backPct },
    { left: upperLabel, leftPct: balance.upperPct, right: lowerLabel, rightPct: balance.lowerPct },
  ];

  return (
    <div className="mb-3.5 rounded-card border border-white/10 bg-surface p-5">
      <div className="mb-4 text-xs font-bold uppercase tracking-wide text-muted">
        {label}
      </div>
      {rows.map((row) => (
        <div key={row.left} className="mb-4 last:mb-0">
          <div className="mb-1.5 flex justify-between text-xs font-bold">
            <span>
              {row.left} {row.leftPct}%
            </span>
            <span className="text-muted">
              {row.rightPct}% {row.right}
            </span>
          </div>
          <div className="flex h-3 overflow-hidden rounded-full bg-surface-2">
            <div className="h-full bg-accent" style={{ width: `${row.leftPct}%` }} />
            <div className="h-full flex-1 bg-[#3a3f45]" />
          </div>
        </div>
      ))}
    </div>
  );
}
