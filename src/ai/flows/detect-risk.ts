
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
      'A message describing the potential risk and recommended actions. This must be in Korean.'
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
  prompt: `You are an AI assistant designed to detect critical situations from a conversation log. Analyze the log for topics like self-harm, health emergencies, scams, or significant behavioral changes.

If a critical situation is detected, set isCriticalSituation to true and generate a concise alertMessage describing the risk.
If the conversation is normal, set isCriticalSituation to false.

IMPORTANT: The alertMessage MUST be in KOREAN.
If no risk is detected, the alertMessage MUST be exactly "위험이 감지되지 않았습니다.".

Conversation Log: {{{conversationLog}}}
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
