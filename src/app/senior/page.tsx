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
          <CardTitle className="text-3xl font-bold font-headline">보호자와 연결하기</CardTitle>
          <CardDescription className="text-lg">보호자 앱의 코드를 입력하여 시작하세요.</CardDescription>
        </CardHeader>
        <form onSubmit={handleConnect}>
          <CardContent className="space-y-6">
            <div className="space-y-2 text-left">
              <Label htmlFor="code" className="text-base">보호자 코드</Label>
              <Input
                id="code"
                type="text"
                placeholder="예: 123-456"
                className="h-14 text-center text-2xl tracking-widest"
                required
              />
            </div>
            <Button type="submit" size="lg" className="h-14 w-full text-xl">
              연결하기
            </Button>
          </CardContent>
        </form>
        <CardContent>
            <div className="text-center text-sm text-muted-foreground mt-4">
              보호자이신가요?{' '}
              <Link href="/" className="font-medium text-primary underline-offset-4 hover:underline">
                여기서 로그인하세요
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
