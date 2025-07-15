'use client';

import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Logo } from '@/components/Logo';
import { HeartHandshake } from 'lucide-react';
import Link from 'next/link';

export default function SeniorLinkPage() {
  const router = useRouter();

  const handleConnect = (e: React.FormEvent) => {
    e.preventDefault();
    // Mock connect logic
    router.push('/senior/chat');
  };

  return (
    <div className="flex min-h-screen w-full flex-col items-center justify-center bg-accent p-4">
      <Card className="w-full max-w-lg text-center shadow-2xl">
        <CardHeader>
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary">
            <HeartHandshake className="h-10 w-10" />
          </div>
          <CardTitle className="text-3xl font-bold font-headline">Connect with your Guardian</CardTitle>
          <CardDescription className="text-lg">Please enter the code from your guardian&apos;s app to get started.</CardDescription>
        </CardHeader>
        <form onSubmit={handleConnect}>
          <CardContent className="space-y-6">
            <div className="space-y-2 text-left">
              <Label htmlFor="code" className="text-base">Guardian Code</Label>
              <Input
                id="code"
                type="text"
                placeholder="e.g. 123-456"
                className="h-14 text-center text-2xl tracking-widest"
                required
              />
            </div>
            <Button type="submit" size="lg" className="h-14 w-full text-xl">
              Connect
            </Button>
          </CardContent>
        </form>
        <CardContent>
            <div className="text-center text-sm text-muted-foreground mt-4">
              Are you a guardian?{' '}
              <Link href="/" className="font-medium text-primary underline-offset-4 hover:underline">
                Login here
              </Link>
            </div>
        </CardContent>
      </Card>
      <footer className="mt-8">
        <Logo />
      </footer>
    </div>
  );
}
