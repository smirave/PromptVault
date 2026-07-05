import { cx } from '../lib/utils';

interface LogoProps {
  size?: number;
  withWordmark?: boolean;
  className?: string;
}

export function Logo({ size = 28, withWordmark = true, className }: LogoProps) {
  return (
    <div className={cx('flex items-center gap-2', className)}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <rect width="40" height="40" rx="12" fill="var(--color-vault-violet)" />
        <path
          d="M20 10.5c-3.4 0-6.1 2.6-6.1 5.9 0 2.1 1.1 4 2.8 5.1l-1.9 8.1c-.1.5.3 1 .8 1h8.8c.5 0 .9-.5.8-1l-1.9-8.1c1.7-1.1 2.8-3 2.8-5.1 0-3.3-2.7-5.9-6.1-5.9z"
          fill="var(--color-vault-gold)"
        />
        <circle cx="20" cy="16.4" r="2.2" fill="var(--color-vault-violet)" />
      </svg>
      {withWordmark && (
        <span className="font-display font-semibold text-lg tracking-tight text-[var(--color-vault-violet)]">
          PromptVault
        </span>
      )}
    </div>
  );
}
