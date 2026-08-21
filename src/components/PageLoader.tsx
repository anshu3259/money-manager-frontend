import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export function PageLoader({ className }: { className?: string }) {
  return (
    <div className={cn('flex h-full min-h-[40vh] w-full items-center justify-center', className)}>
      <Loader2 className="h-6 w-6 animate-spin text-primary" />
    </div>
  );
}

export function FullScreenLoader() {
  return (
    <div className="flex h-screen w-full items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground">Loading...</p>
      </div>
    </div>
  );
}
