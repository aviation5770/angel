
'use server';

/**
 * @fileOverview Summarizes conversation logs to provide caregivers with a quick understanding of key topics and emotional state.
 *
 * - summarizeConversation - A function that summarizes conversation logs.
 * - SummarizeConversationInput - The input type for the summarizeConversation function.
 * - SummarizeConversationOutput - The return type for the summarizeConversation function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizeConversationInputSchema = z.object({
  conversationLog: z
    .string()
    .describe('The complete conversation log between the AI chatbot and the senior.'),
});
export type SummarizeConversationInput = z.infer<
  typeof SummarizeConversationInputSchema
>;

const SummarizeConversationOutputSchema = z.object({
  summary: z
    .string()
    .describe(
      'A concise summary of the conversation, including key topics discussed and the overall emotional state of the senior. This must be in Korean.'
    ),
});
export type SummarizeConversationOutput = z.infer<
  typeof SummarizeConversationOutputSchema
>;

export async function summarizeConversation(
  input: SummarizeConversationInput
): Promise<SummarizeConversationOutput> {
  return summarizeConversationFlow(input);
}

const prompt = ai.definePrompt({
  name: 'summarizeConversationPrompt',
  input: {schema: SummarizeConversationInputSchema},
  output: {schema: SummarizeConversationOutputSchema},
  prompt: `당신은 보호자를 위해 대화를 요약하는 AI 입니다. 아래 대화 내용을 바탕으로, 대화의 핵심 주제와 어르신의 감정 상태를 파악하여 요약문을 생성해주세요. 요약문은 반드시 한국어로 작성해야 합니다.

Conversation Log:
{{{conversationLog}}}`,
});

const summarizeConversationFlow = ai.defineFlow(
  {
    name: 'summarizeConversationFlow',
    inputSchema: SummarizeConversationInputSchema,
    outputSchema: SummarizeConversationOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
