import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Frown } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="flex h-full flex-1 flex-col items-center justify-center text-center p-4">
      <Frown className="w-16 h-16 text-muted-foreground mb-4" />
      <h2 className="text-3xl font-headline font-bold mb-2">Page Not Found</h2>
      <p className="text-muted-foreground mb-6 font-serif">The memorial you are looking for does not exist or has been moved.</p>
      <Button asChild>
        <Link href="/">Return to the Cemetery</Link>
      </Button>
    </div>
  );
}
