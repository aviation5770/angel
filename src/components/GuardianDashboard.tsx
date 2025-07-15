
'use client';

import React, { useState, useEffect } from 'react';
import {
  AlertCircle,
  BarChart2,
  Bot,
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
import { PersonaCustomizer } from './PersonaCustomizer';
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
  id: string;
  date: string;
  summary: string;
  risk: '낮음' | '중간' | '높음';
  alertMessage?: string;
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

export function GuardianDashboard() {
  const [conversations, setConversations] = useState<ProcessedConversation[]>([]);
  const [emotionChartData, setEmotionChartData] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadAndProcessConversations() {
      setIsLoading(true);
      const storedData = localStorage.getItem('chatHistory');
      if (!storedData) {
        setIsLoading(false);
        return;
      }
      
      const storedConversations: StoredConversation[] = JSON.parse(storedData);
      const processed: ProcessedConversation[] = [];

      // For emotion chart aggregation
      const dailyEmotions: Record<string, { joy: number, sadness: number, neutral: number, count: number }> = {};

      for (const convo of storedConversations.slice(-7)) { // Process last 7 conversations
        try {
          const [summaryResult, riskResult] = await Promise.all([
            summarizeConversation({ conversationLog: convo.log }),
            detectRisk({ conversationLog: convo.log }),
          ]);
          
          const riskLevel = riskResult.isCriticalSituation ? '높음' : '낮음';
          
          processed.push({
            id: convo.date,
            date: new Date(convo.date).toLocaleDateString('ko-KR'),
            summary: summaryResult.summary,
            risk: riskLevel,
            alertMessage: riskResult.isCriticalSituation ? riskResult.alertMessage : undefined,
          });

          // Aggregate emotions by day
          const dateKey = new Date(convo.date).toLocaleDateString('ko-KR', { weekday: 'short' }).replace('.', '');
          if (!dailyEmotions[dateKey]) {
            dailyEmotions[dateKey] = { joy: 0, sadness: 0, neutral: 0, count: 0 };
          }
          const emotions = getEmotionCounts(summaryResult.summary);
          dailyEmotions[dateKey].joy += emotions.joy;
          dailyEmotions[dateKey].sadness += emotions.sadness;
          dailyEmotions[dateKey].neutral += emotions.neutral;
          dailyEmotions[dateKey].count++;

        } catch (error) {
          console.error("Error processing conversation:", error);
        }
      }

      const chartData = Object.entries(dailyEmotions).map(([date, data]) => ({
          date,
          joy: data.joy,
          sadness: data.sadness,
          neutral: data.neutral,
      })).slice(-7); // take last 7 days for chart

      setEmotionChartData(chartData);
      setConversations(processed.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
      setIsLoading(false);
    }

    loadAndProcessConversations();
  }, []);

  const highRiskAlerts = conversations.filter(c => c.risk === '높음');

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-3xl font-bold font-headline">대시보드</h1>
        <p className="text-muted-foreground">안녕하세요! 부모님의 최근 소식입니다.</p>
      </div>
      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="overview">
            <BarChart2 className="mr-2 h-4 w-4" /> 개요
          </TabsTrigger>
          <TabsTrigger value="conversations">
            <MessageSquare className="mr-2 h-4 w-4" /> 대화 기록
          </TabsTrigger>
          <TabsTrigger value="persona">
            <Bot className="mr-2 h-4 w-4" /> AI 페르소나
          </TabsTrigger>
        </TabsList>
        <TabsContent value="overview" className="mt-6 space-y-6">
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
              {isLoading ? <Skeleton className="min-h-[250px] w-full" /> : 
                emotionChartData.length > 0 ? (
                  <ChartContainer config={chartConfig} className="min-h-[250px] w-full">
                    <BarChart accessibilityLayer data={emotionChartData}>
                      <CartesianGrid vertical={false} />
                      <XAxis
                        dataKey="date"
                        tickLine={false}
                        tickMargin={10}
                        axisLine={false}
                      />
                      <YAxis allowDecimals={false} />
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <ChartLegend content={<ChartLegendContent />} />
                      <Bar dataKey="joy" stackId="a" fill="var(--color-joy)" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="sadness" stackId="a" fill="var(--color-sadness)" />
                      <Bar dataKey="neutral" stackId="a" fill="var(--color-neutral)" />
                    </BarChart>
                  </ChartContainer>
                ) : (
                  <p className="text-muted-foreground text-center">감정 데이터를 표시할 대화 기록이 충분하지 않습니다.</p>
                )
              }
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="conversations" className="mt-6">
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
                      <TableHead>날짜</TableHead>
                      <TableHead>요약</TableHead>
                      <TableHead className="text-right">위험 수준</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {conversations.map((convo) => (
                      <TableRow key={convo.id}>
                        <TableCell>{convo.date}</TableCell>
                        <TableCell>{convo.summary}</TableCell>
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
                <p className="text-muted-foreground text-center">표시할 대화 기록이 없습니다.</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="persona" className="mt-6">
          <PersonaCustomizer />
        </TabsContent>
      </Tabs>
    </div>
  );
}
