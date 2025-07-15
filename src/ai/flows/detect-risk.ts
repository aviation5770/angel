// src/ai/flows/detect-risk.ts
'use server';
/**
 * @fileOverview Detects critical situations or unusual behavior from the senior's conversation with the AI chatbot.
 *
 * - detectRisk - A function that initiates the risk detection process.
 * - DetectRiskInput - The input type for the detectRisk function.
 * - DetectRiskOutput - The return type for the detectRisk function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const DetectRiskInputSchema = z.object({
  conversationLog: z
    .string()
    .describe(
      'The complete conversation log between the senior and the AI chatbot.'
    ),
});
export type DetectRiskInput = z.infer<typeof DetectRiskInputSchema>;

const DetectRiskOutputSchema = z.object({
  isCriticalSituation: z
    .boolean()
    .describe(
      'Whether the conversation indicates a critical situation or unusual behavior.'
    ),
  alertMessage: z
    .string()
    .describe(
      'A message describing the potential risk and recommended actions.'
    ),
});
export type DetectRiskOutput = z.infer<typeof DetectRiskOutputSchema>;

export async function detectRisk(input: DetectRiskInput): Promise<DetectRiskOutput> {
  return detectRiskFlow(input);
}

const prompt = ai.definePrompt({
  name: 'detectRiskPrompt',
  input: {schema: DetectRiskInputSchema},
  output: {schema: DetectRiskOutputSchema},
  prompt: `You are an AI assistant designed to detect critical situations or unusual behavior in a conversation log between a senior citizen and an AI chatbot.

  Analyze the following conversation log and determine if there is a critical situation or unusual behavior that requires immediate attention.

  Conversation Log: {{{conversationLog}}}

  Based on your analysis, determine the value of the isCriticalSituation boolean, and generate an appropriate alertMessage if needed. 
  The alertMessage MUST be in KOREAN.
  
  If the conversation includes topics like self-harm, health emergencies, scams, or significant changes in behavior, then isCriticalSituation should be true.
  If the conversation is normal, then isCriticalSituation should be false and the alert message can be a generic "위험이 감지되지 않았습니다.".
  `,
});

const detectRiskFlow = ai.defineFlow(
  {
    name: 'detectRiskFlow',
    inputSchema: DetectRiskInputSchema,
    outputSchema: DetectRiskOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
