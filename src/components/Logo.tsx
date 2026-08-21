import { Wallet } from 'lucide-react';
import { cn } from '@/lib/utils';

interface LogoProps {
  className?: string;
  iconClassName?: string;
  showText?: boolean;
  textClassName?: string;
}

export function Logo({ className, iconClassName, showText = true, textClassName }: LogoProps) {
  return (
    <div className={cn('flex items-center gap-2', className)}>
      <div
        className={cn(
          'flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 text-white shadow-lg shadow-blue-500/30',
          iconClassName,
        )}
      >
        <Wallet className="h-5 w-5" />
      </div>
      {showText && (
        <span className={cn('text-lg font-bold tracking-tight', textClassName)}>
          Money<span className="text-primary">Manager</span>
        </span>
      )}
    </div>
  );
}
