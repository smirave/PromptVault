export function TagBadge({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center rounded-full bg-[var(--color-vault-indigo-light)] px-2.5 py-0.5 text-xs font-medium text-[var(--color-vault-indigo-dark)]">
      #{label}
    </span>
  );
}
