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
      'A concise summary of the conversation, including key topics discussed and the overall emotional state of the senior.'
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
  prompt: `You are an AI assistant specialized in summarizing conversations for caregivers. 
  
  Please provide a concise summary of the following conversation log. The summary MUST be in KOREAN.
  
  The summary should highlight the key topics discussed and the overall emotional state of the senior. This summary should allow caregivers to quickly understand the essence of the conversation without reading the entire log.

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
