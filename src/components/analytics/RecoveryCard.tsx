import { JsonPeripheralBlock } from "@/components/JsonPeripheralBlock";

export function RecoveryCard({
  recovery,
  label,
}: {
  recovery: unknown;
  label: string;
}) {
  return (
    <JsonPeripheralBlock
      title={label}
      data={recovery}
      className="rounded-card border border-white/10 bg-surface p-5"
    />
  );
}
