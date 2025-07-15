
'use client';

import React, { useState, useEffect } from 'react';
import {
  AlertCircle,
  BarChart2,
  Copy,
  MessageSquare,
} from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from './ui/table';
import { Badge } from './ui/badge';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
} from '@/components/ui/chart';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import { summarizeConversation } from '@/ai/flows/summarize-conversation';
import { detectRisk } from '@/ai/flows/detect-risk';
import { Skeleton } from './ui/skeleton';
import { Button } from './ui/button';
import { useToast } from '@/hooks/use-toast';
import { Input } from './ui/input';
import { Label } from './ui/label';

const chartConfig = {
  joy: { label: '기쁨', color: 'hsl(var(--chart-2))' },
  sadness: { label: '슬픔', color: 'hsl(var(--chart-1))' },
  neutral: { label: '중립', color: 'hsl(var(--muted))' },
};

interface StoredConversation {
  date: string;
  log: string;
}

interface ProcessedConversation {
  id: string; // ISO date string, used as a unique key
  date: string; // Formatted date string for display
  summary: string;
  risk: '낮음' | '높음';
  alertMessage?: string;
  emotions: { joy: number, sadness: number, neutral: number };
}

const emotionKeywords = {
  joy: ['행복', '즐거움', '기쁨', '신남', '좋아'],
  sadness: ['슬픔', '외로움', '우울', '힘듦', '아픔'],
};

function getEmotionCounts(summary: string) {
    const joyCount = emotionKeywords.joy.filter(kw => summary.includes(kw)).length;
    const sadnessCount = emotionKeywords.sadness.filter(kw => summary.includes(kw)).length;
    const neutralCount = (joyCount === 0 && sadnessCount === 0) ? 1 : 0;
    return { joy: joyCount, sadness: sadnessCount, neutral: neutralCount };
}

function requestNotificationPermission() {
  if (!('Notification' in window)) {
    console.log("This browser does not support desktop notification");
  } else if (Notification.permission !== 'denied') {
    Notification.requestPermission();
  }
}

function showNotification(title: string, body: string) {
  if (Notification.permission === 'granted') {
    new Notification(title, { body });
  }
}

export function GuardianDashboard() {
  const [conversations, setConversations] = useState<ProcessedConversation[]>([]);
  const [emotionChartData, setEmotionChartData] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [connectionCode, setConnectionCode] = useState('');
  const { toast } = useToast();

  useEffect(() => {
    requestNotificationPermission();

    let guardianEmail: string | null = null;
    const currentGuardianStr = localStorage.getItem('currentGuardian');
    if (currentGuardianStr) {
      const currentGuardian = JSON.parse(currentGuardianStr);
      guardianEmail = currentGuardian.email;
      let allGuardianData = JSON.parse(localStorage.getItem('guardianData') || '{}');
      
      let guardianData = allGuardianData[currentGuardian.email];
      if (!guardianData) {
        guardianData = {};
      }

      if (!guardianData.connectionCode) {
        guardianData.connectionCode = `${Math.floor(100 + Math.random() * 900)}-${Math.floor(100 + Math.random() * 900)}`;
        allGuardianData[currentGuardian.email] = guardianData;
        localStorage.setItem('guardianData', JSON.stringify(allGuardianData));
      }
      setConnectionCode(guardianData.connectionCode);
    }
    
    async function loadAndProcessConversations() {
      setIsLoading(true);
      const rawChatHistory: StoredConversation[] = JSON.parse(localStorage.getItem('chatHistory') || '[]');
      
      const processedDataKey = `processedConversations_${guardianEmail}`;
      const previouslyProcessed: ProcessedConversation[] = JSON.parse(localStorage.getItem(processedDataKey) || '[]');
      
      const processedIds = new Set(previouslyProcessed.map(c => c.id));
      const newConversations = rawChatHistory.filter(c => !processedIds.has(c.date));

      let updatedProcessedConversations = [...previouslyProcessed];

      if (newConversations.length > 0) {
        for (const convo of newConversations) {
          try {
            const [summaryResult, riskResult] = await Promise.all([
              summarizeConversation({ conversationLog: convo.log }),
              detectRisk({ conversationLog: convo.log }),
            ]);
            
            const riskLevel = riskResult.isCriticalSituation ? '높음' : '낮음';
            const emotions = getEmotionCounts(summaryResult.summary);
            
            const processedConvo: ProcessedConversation = {
              id: convo.date,
              date: new Date(convo.date).toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric' }),
              summary: summaryResult.summary,
              risk: riskLevel,
              alertMessage: riskResult.isCriticalSituation ? riskResult.alertMessage : undefined,
              emotions: emotions
            };
            updatedProcessedConversations.push(processedConvo);
            
            if (riskResult.isCriticalSituation) {
              showNotification('긴급 위험 알림', riskResult.alertMessage);
            }
          } catch (error) {
            console.error("Error processing new conversation:", error);
          }
        }
        localStorage.setItem(processedDataKey, JSON.stringify(updatedProcessedConversations));
      }

      // Sort all conversations by date after processing
      updatedProcessedConversations.sort((a, b) => new Date(b.id).getTime() - new Date(a.id).getTime());

      // Prepare chart data from the last 7 days of processed conversations
      const dailyEmotions: Record<string, { joy: number, sadness: number, neutral: number }> = {};
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

      for (const convo of updatedProcessedConversations) {
        if (new Date(convo.id) < sevenDaysAgo) continue;
        
        const dateKey = new Date(convo.id).toLocaleDateString('ko-KR', { month: 'numeric', day: 'numeric' });
        if (!dailyEmotions[dateKey]) {
          dailyEmotions[dateKey] = { joy: 0, sadness: 0, neutral: 0 };
        }
        dailyEmotions[dateKey].joy += convo.emotions.joy;
        dailyEmotions[dateKey].sadness += convo.emotions.sadness;
        dailyEmotions[dateKey].neutral += convo.emotions.neutral;
      }
      
      const chartData = Object.entries(dailyEmotions)
        .map(([date, data]) => ({ date, ...data }))
        .sort((a, b) => new Date(a.date).getTime() - new Date(b.date));

      setEmotionChartData(chartData);
      setConversations(updatedProcessedConversations);
      setIsLoading(false);
    }

    if (guardianEmail) {
      loadAndProcessConversations();
    } else {
      setIsLoading(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCopyCode = () => {
    navigator.clipboard.writeText(connectionCode);
    toast({
      title: "연결 코드 복사됨",
      description: "코드가 클립보드에 복사되었습니다.",
    });
  };

  const highRiskAlerts = conversations.filter(c => c.risk === '높음');

  return (
    <div className="flex flex-col gap-4 md:gap-8">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold font-headline">대시보드</h1>
        <p className="text-muted-foreground">안녕하세요! 부모님의 최근 소식입니다.</p>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle>어르신과 연결하기</CardTitle>
          <CardDescription>
            어르신 기기에서 아래 코드를 입력하여 계정을 연결하세요.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center space-x-2">
            <div className="grid flex-1 gap-2">
                <Label htmlFor="connection-code" className="sr-only">
                    연결 코드
                </Label>
                <Input
                    id="connection-code"
                    value={connectionCode}
                    readOnly
                    className="text-lg font-mono tracking-widest"
                />
            </div>
            <Button onClick={handleCopyCode} variant="outline" size="icon" aria-label="코드 복사">
                <Copy className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="overview">
            <BarChart2 className="mr-2 h-4 w-4" /> 개요
          </TabsTrigger>
          <TabsTrigger value="conversations">
            <MessageSquare className="mr-2 h-4 w-4" /> 대화 기록
          </TabsTrigger>
        </TabsList>
        <TabsContent value="overview" className="mt-4 md:mt-6 space-y-4 md:space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>위험 알림</CardTitle>
              <CardDescription>
                잠재적 위험이나 특이 행동에 대한 즉각적인 알림입니다.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <Skeleton className="h-20 w-full" />
              ) : highRiskAlerts.length > 0 ? (
                highRiskAlerts.map(alert => (
                  <Alert variant="destructive" key={alert.id} className="mb-4">
                    <AlertCircle className="h-4 w-4" />
                    <AlertTitle>높은 위험 감지됨 ({alert.date})</AlertTitle>
                    <AlertDescription>
                      {alert.alertMessage}
                    </AlertDescription>
                  </Alert>
                ))
              ) : (
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle>안전</AlertTitle>
                  <AlertDescription>
                    최근 대화에서 감지된 위험이 없습니다.
                  </AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>주간 감정 요약</CardTitle>
              <CardDescription>
                대화를 기반으로 한 감정 상태 개요입니다.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? <Skeleton className="min-h-[200px] md:min-h-[250px] w-full" /> : 
                emotionChartData.length > 0 ? (
                  <ChartContainer config={chartConfig} className="min-h-[200px] md:min-h-[250px] w-full">
                    <BarChart accessibilityLayer data={emotionChartData}>
                      <CartesianGrid vertical={false} />
                      <XAxis
                        dataKey="date"
                        tickLine={false}
                        tickMargin={10}
                        axisLine={false}
                        stroke="#888888"
                        fontSize={12}
                      />
                      <YAxis allowDecimals={false} stroke="#888888" fontSize={12} />
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <ChartLegend content={<ChartLegendContent />} />
                      <Bar dataKey="joy" stackId="a" fill="var(--color-joy)" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="sadness" stackId="a" fill="var(--color-sadness)" />
                      <Bar dataKey="neutral" stackId="a" fill="var(--color-neutral)" />
                    </BarChart>
                  </ChartContainer>
                ) : (
                  <p className="text-muted-foreground text-center py-8">감정 데이터를 표시할 대화 기록이 충분하지 않습니다.</p>
                )
              }
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="conversations" className="mt-4 md:mt-6">
          <Card>
            <CardHeader>
              <CardTitle>대화 기록</CardTitle>
              <CardDescription>
                최근 대화 요약을 검토합니다.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                  <div className="space-y-4">
                      <Skeleton className="h-12 w-full" />
                      <Skeleton className="h-12 w-full" />
                      <Skeleton className="h-12 w-full" />
                  </div>
              ) : conversations.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="hidden md:table-cell">날짜</TableHead>
                      <TableHead>요약</TableHead>
                      <TableHead className="text-right">위험</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {conversations.map((convo) => (
                      <TableRow key={convo.id}>
                        <TableCell className="hidden md:table-cell">{convo.date}</TableCell>
                        <TableCell>
                          <div className="md:hidden text-xs text-muted-foreground">{convo.date}</div>
                          {convo.summary}
                        </TableCell>
                        <TableCell className="text-right">
                          <Badge
                            variant={
                              convo.risk === '높음'
                                ? 'destructive'
                                : 'secondary'
                            }
                          >
                            {convo.risk}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <p className="text-muted-foreground text-center py-8">표시할 대화 기록이 없습니다.</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
