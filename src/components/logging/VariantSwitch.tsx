import type { Variant } from "./logging-reducer";

const OPTIONS: { variant: Variant; labelKey: "v_steppers" | "v_prefill" | "v_chips" }[] = [
  { variant: "steppers", labelKey: "v_steppers" },
  { variant: "fields", labelKey: "v_prefill" },
  { variant: "chips", labelKey: "v_chips" },
];

export function VariantSwitch({
  variant,
  onChange,
  labels,
}: {
  variant: Variant;
  onChange: (variant: Variant) => void;
  labels: Record<"v_steppers" | "v_prefill" | "v_chips", string>;
}) {
  return (
    <div className="mb-5 flex gap-1.5 rounded-control border border-white/10 bg-surface p-[5px]">
      {OPTIONS.map((option) => {
        const active = option.variant === variant;
        return (
          <button
            key={option.variant}
            type="button"
            onClick={() => onChange(option.variant)}
            className={`h-9 flex-1 rounded-control text-[13px] font-bold ${
              active ? "bg-accent text-bg" : "text-muted"
            }`}
          >
            {labels[option.labelKey]}
          </button>
        );
      })}
    </div>
  );
}
