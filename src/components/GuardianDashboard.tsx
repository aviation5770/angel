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
  { date: 'Mon', joy: 5, sadness: 1, neutral: 4 },
  { date: 'Tue', joy: 6, sadness: 2, neutral: 2 },
  { date: 'Wed', joy: 8, sadness: 1, neutral: 1 },
  { date: 'Thu', joy: 7, sadness: 1, neutral: 2 },
  { date: 'Fri', joy: 9, sadness: 0, neutral: 1 },
  { date: 'Sat', joy: 7, sadness: 2, neutral: 1 },
  { date: 'Sun', joy: 6, sadness: 1, neutral: 3 },
];

const chartConfig = {
  joy: { label: 'Joy', color: 'hsl(var(--chart-2))' },
  sadness: { label: 'Sadness', color: 'hsl(var(--chart-1))' },
  neutral: { label: 'Neutral', color: 'hsl(var(--muted))' },
};

const conversations = [
  {
    id: 1,
    date: '2024-07-21',
    summary: "Talked about gardening and grandchildren. Seemed happy and engaged.",
    risk: 'Low',
  },
  {
    id: 2,
    date: '2024-07-20',
    summary: "Mentioned feeling a bit lonely in the evening. Watched a movie.",
    risk: 'Low',
  },
  {
    id: 3,
    date: '2024-07-19',
    summary: "Seemed confused about medication time. Mentioned a scam phone call.",
    risk: 'High',
  },
];

export function GuardianDashboard() {
  return (
    <div className="flex flex-col gap-8">
       <div>
            <h1 className="text-3xl font-bold font-headline">Dashboard</h1>
            <p className="text-muted-foreground">Welcome! Here is the latest summary for your loved one.</p>
        </div>
      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="overview">
            <BarChart2 className="mr-2 h-4 w-4" /> Overview
          </TabsTrigger>
          <TabsTrigger value="conversations">
            <MessageSquare className="mr-2 h-4 w-4" /> Conversations
          </TabsTrigger>
          <TabsTrigger value="persona">
            <Bot className="mr-2 h-4 w-4" /> AI Persona
          </TabsTrigger>
        </TabsList>
        <TabsContent value="overview" className="mt-6 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Risk Alerts</CardTitle>
              <CardDescription>
                Immediate notifications about potential risks or unusual
                behavior.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>High Risk Detected</AlertTitle>
                <AlertDescription>
                  Conversation on 2024-07-19 mentioned a potential scam call. We recommend checking in immediately.
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Weekly Emotional Summary</CardTitle>
              <CardDescription>
                An overview of emotional states based on conversations.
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
              <CardTitle>Conversation Logs</CardTitle>
              <CardDescription>
                Review summaries of recent conversations.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Summary</TableHead>
                    <TableHead className="text-right">Risk Level</TableHead>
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
                            convo.risk === 'High'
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
