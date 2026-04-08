import { CelticCross } from '@/components/icons';
import Link from 'next/link';

export function Footer() {
  return (
    <footer className="w-full shrink-0 border-t bg-background py-1 sm:py-4">
      <div className="container mx-auto flex flex-col items-center justify-center gap-0 px-4 text-center sm:flex-row sm:gap-1 sm:justify-between md:px-6">
        <div className="flex items-center gap-2">
          <CelticCross className="h-4 w-4 text-muted-foreground/40 sm:h-6 sm:w-6" />
          <p className="text-xs text-muted-foreground/40">
            &copy; 2026 www.reilig.online
          </p>
        </div>
        <div className="flex items-center gap-x-4">
            <p className="text-xs text-muted-foreground/60">
              Oleksandr Mishcheriakov
            </p>
            <Link href="/login" className="text-xs text-muted-foreground/60 hover:text-muted-foreground transition-colors">
                Admin
            </Link>
        </div>
      </div>
    </footer>
  );
}
