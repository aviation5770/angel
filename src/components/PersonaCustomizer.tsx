'use client';

import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { generatePersonaPrompt } from '@/ai/flows/generate-persona-prompt';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import React from 'react';

const personaSchema = z.object({
  name: z.string().min(1, '이름은 최소 1자 이상이어야 합니다.'),
  age: z.coerce.number().min(18, '나이는 18세 이상이어야 합니다.'),
  relationship: z.string().min(2, '관계는 필수 항목입니다.'),
  interests: z.string().min(2, '관심사를 하나 이상 입력해주세요.'),
  personality: z.string().min(5, '성격 설명이 너무 짧습니다.'),
  communicationStyle: z.string(),
});

type PersonaFormValues = z.infer<typeof personaSchema>;

export function PersonaCustomizer() {
  const { toast } = useToast();
  const [isGenerating, setIsGenerating] = React.useState(false);

  const form = useForm<PersonaFormValues>({
    resolver: zodResolver(personaSchema),
    defaultValues: {
      name: '지혜',
      age: 28,
      relationship: '손녀',
      interests: '정원 가꾸기, 클래식 영화, 독서',
      personality: '따뜻하고 인내심이 많으며 유머 감각이 있는 좋은 경청자.',
      communicationStyle: 'Informal',
    },
  });

  async function onSubmit(data: PersonaFormValues) {
    setIsGenerating(true);
    try {
      const result = await generatePersonaPrompt(data);
      console.log('생성된 페르소나 프롬프트:', result.personaPrompt);
      toast({
        title: '페르소나 업데이트 완료!',
        description: 'AI 동반자가 새로운 페르소나로 업데이트되었습니다.',
      });
    } catch (error) {
      console.error('페르소나 생성 실패:', error);
      toast({
        variant: 'destructive',
        title: '오류',
        description: 'AI 페르소나를 업데이트할 수 없습니다. 다시 시도해주세요.',
      });
    } finally {
        setIsGenerating(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>AI 페르소나 맞춤 설정</CardTitle>
        <CardDescription>
          AI의 성격을 친숙하고 편안한 동반자로 만들어보세요.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>페르소나 이름</FormLabel>
                    <FormControl>
                      <Input placeholder="예: 알렉스" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="age"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>페르소나 나이</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="예: 25" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="relationship"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>어르신과의 관계</FormLabel>
                  <FormControl>
                    <Input placeholder="예: 친구, 손주" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="interests"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>관심사</FormLabel>
                  <FormControl>
                    <Input placeholder="예: 뜨개질, 옛날 노래, 고양이" {...field} />
                  </FormControl>
                  <FormDescription>
                    AI가 대화할 수 있는 주제를 나열해주세요.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="personality"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>성격 특성</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="페르소나의 성격을 설명해주세요. 예: 활기차고, 인내심이 많으며, 공감 능력이 뛰어남."
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="communicationStyle"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>대화 스타일</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="대화 스타일 선택" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="Formal">격식체</SelectItem>
                      <SelectItem value="Informal">비격식체</SelectItem>
                      <SelectItem value="Friendly">다정하게</SelectItem>
                      <SelectItem value="Respectful">존중하는</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" disabled={isGenerating}>
              {isGenerating ? "생성 중..." : "페르소나 생성 및 저장"}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
