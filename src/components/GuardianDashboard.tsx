'use client';

import {
  AlertCircle,
  BarChart2,
  Bot,
  MessageSquare,
  Smile,
  Users,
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

const emotionChartData = [
  { date: '월', joy: 5, sadness: 1, neutral: 4 },
  { date: '화', joy: 6, sadness: 2, neutral: 2 },
  { date: '수', joy: 8, sadness: 1, neutral: 1 },
  { date: '목', joy: 7, sadness: 1, neutral: 2 },
  { date: '금', joy: 9, sadness: 0, neutral: 1 },
  { date: '토', joy: 7, sadness: 2, neutral: 1 },
  { date: '일', joy: 6, sadness: 1, neutral: 3 },
];

const chartConfig = {
  joy: { label: '기쁨', color: 'hsl(var(--chart-2))' },
  sadness: { label: '슬픔', color: 'hsl(var(--chart-1))' },
  neutral: { label: '중립', color: 'hsl(var(--muted))' },
};

const conversations = [
  {
    id: 1,
    date: '2024-07-21',
    summary: "정원 가꾸기와 손주들에 대해 이야기했습니다. 행복하고 활기차 보였습니다.",
    risk: '낮음',
  },
  {
    id: 2,
    date: '2024-07-20',
    summary: "저녁에 약간 외롭다고 언급했습니다. 영화를 봤습니다.",
    risk: '낮음',
  },
  {
    id: 3,
    date: '2024-07-19',
    summary: "약 복용 시간에 대해 혼란스러워 보였습니다. 스캠 전화를 언급했습니다.",
    risk: '높음',
  },
];

export function GuardianDashboard() {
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
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>높은 위험 감지됨</AlertTitle>
                <AlertDescription>
                  2024-07-19 대화에서 잠재적인 스캠 전화가 언급되었습니다. 즉시 확인하는 것을 권장합니다.
                </AlertDescription>
              </Alert>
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
              <ChartContainer config={chartConfig} className="min-h-[200px] w-full">
                <BarChart accessibilityLayer data={emotionChartData}>
                  <CartesianGrid vertical={false} />
                  <XAxis
                    dataKey="date"
                    tickLine={false}
                    tickMargin={10}
                    axisLine={false}
                  />
                  <YAxis />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <ChartLegend content={<ChartLegendContent />} />
                  <Bar dataKey="joy" stackId="a" fill="var(--color-joy)" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="sadness" stackId="a" fill="var(--color-sadness)" />
                  <Bar dataKey="neutral" stackId="a" fill="var(--color-neutral)" />
                </BarChart>
              </ChartContainer>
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
