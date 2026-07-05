import { IconSearch } from './icons';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export function SearchBar({ value, onChange, placeholder = 'Search prompts...' }: SearchBarProps) {
  return (
    <div className="relative">
      <IconSearch
        width={16}
        height={16}
        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-vault-mist)]"
      />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-xl border border-[var(--color-vault-border)] bg-white py-2 pl-9 pr-3 text-sm text-[var(--color-vault-ink)] outline-none placeholder:text-[var(--color-vault-mist)] focus:border-[var(--color-vault-indigo)] focus:ring-2 focus:ring-[var(--color-vault-indigo-light)]"
      />
    </div>
  );
}
