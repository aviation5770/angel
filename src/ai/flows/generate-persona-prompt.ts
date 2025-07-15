'use server';

/**
 * @fileOverview A flow to generate an AI persona prompt based on caregiver input.
 *
 * - generatePersonaPrompt - A function that generates the AI persona prompt.
 * - GeneratePersonaPromptInput - The input type for the generatePersonaPrompt function.
 * - GeneratePersonaPromptOutput - The return type for the generatePersonaPrompt function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GeneratePersonaPromptInputSchema = z.object({
  name: z.string().describe('The name of the AI persona.'),
  age: z.number().describe('The age of the AI persona.'),
  relationship: z.string().describe('The relationship to the senior (e.g., friend, family member).'),
  interests: z.string().describe('The interests of the AI persona.'),
  personality: z.string().describe('The personality traits of the AI persona.'),
  communicationStyle: z.string().describe('The communication style of the AI persona (e.g., formal, informal).'),
});

export type GeneratePersonaPromptInput = z.infer<typeof GeneratePersonaPromptInputSchema>;

const GeneratePersonaPromptOutputSchema = z.object({
  personaPrompt: z.string().describe('The generated AI persona prompt.'),
});

export type GeneratePersonaPromptOutput = z.infer<typeof GeneratePersonaPromptOutputSchema>;

export async function generatePersonaPrompt(input: GeneratePersonaPromptInput): Promise<GeneratePersonaPromptOutput> {
  return generatePersonaPromptFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generatePersonaPromptPrompt',
  input: {schema: GeneratePersonaPromptInputSchema},
  output: {schema: GeneratePersonaPromptOutputSchema},
  prompt: `You are an AI persona generator. Based on the caregiver's input, generate an AI persona prompt that can be used to configure a personalized AI companion for a senior citizen.

  Name: {{{name}}}
  Age: {{{age}}}
  Relationship: {{{relationship}}}
  Interests: {{{interests}}}
  Personality: {{{personality}}}
  Communication Style: {{{communicationStyle}}}

  The AI persona prompt should be detailed and specific, capturing the essence of the desired persona. The generated prompt should be suitable for use in a large language model to create a realistic and engaging AI companion for the senior citizen.

  AI Persona Prompt:`,
});

const generatePersonaPromptFlow = ai.defineFlow(
  {
    name: 'generatePersonaPromptFlow',
    inputSchema: GeneratePersonaPromptInputSchema,
    outputSchema: GeneratePersonaPromptOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
