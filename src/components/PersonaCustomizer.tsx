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
  name: z.string().min(2, 'Name must be at least 2 characters.'),
  age: z.coerce.number().min(18, 'Age must be at least 18.'),
  relationship: z.string().min(2, 'Relationship is required.'),
  interests: z.string().min(5, 'Please list some interests.'),
  personality: z.string().min(10, 'Personality description is too short.'),
  communicationStyle: z.string(),
});

type PersonaFormValues = z.infer<typeof personaSchema>;

export function PersonaCustomizer() {
  const { toast } = useToast();
  const [isGenerating, setIsGenerating] = React.useState(false);

  const form = useForm<PersonaFormValues>({
    resolver: zodResolver(personaSchema),
    defaultValues: {
      name: 'Jamie',
      age: 28,
      relationship: 'Grandchild',
      interests: 'Gardening, classic movies, reading',
      personality: 'Warm, patient, and a good listener with a sense of humor.',
      communicationStyle: 'Informal',
    },
  });

  async function onSubmit(data: PersonaFormValues) {
    setIsGenerating(true);
    try {
      const result = await generatePersonaPrompt(data);
      console.log('Generated Persona Prompt:', result.personaPrompt);
      toast({
        title: 'Persona Updated!',
        description: 'The AI companion has been updated with the new persona.',
      });
    } catch (error) {
      console.error('Failed to generate persona:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Could not update the AI persona. Please try again.',
      });
    } finally {
        setIsGenerating(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>AI Persona Customization</CardTitle>
        <CardDescription>
          Shape the AI&apos;s personality to be a familiar and comforting
          companion.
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
                    <FormLabel>Persona Name</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Alex" {...field} />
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
                    <FormLabel>Persona Age</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="e.g., 25" {...field} />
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
                  <FormLabel>Relationship to Senior</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Friend, Grandchild" {...field} />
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
                  <FormLabel>Interests</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Knitting, old music, cats" {...field} />
                  </FormControl>
                  <FormDescription>
                    List some topics the AI can talk about.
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
                  <FormLabel>Personality Traits</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Describe the persona's personality. e.g., Cheerful, patient, and empathetic."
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
                  <FormLabel>Communication Style</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a communication style" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="Formal">Formal</SelectItem>
                      <SelectItem value="Informal">Informal</SelectItem>
                      <SelectItem value="Friendly">Friendly</SelectItem>
                      <SelectItem value="Respectful">Respectful</_SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" disabled={isGenerating}>
              {isGenerating ? "Generating..." : "Generate & Save Persona"}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
