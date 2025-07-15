'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { cn } from '@/lib/utils';
import { Logo } from '../Logo';

interface Message {
  id: number;
  text: string;
  sender: 'user' | 'ai';
}

export default function ChatInterface() {
  const [isListening, setIsListening] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [interimTranscript, setInterimTranscript] = useState('');
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  const personaName = "Jamie"; // This would be fetched from the guardian's settings

  useEffect(() => {
    // Greet the user when the chat loads
    setMessages([
      {
        id: 1,
        text: `Hi! It's your friend, ${personaName}. What would you like to talk about today?`,
        sender: 'ai',
      },
    ]);
  }, [personaName]);

  const handleToggleListening = () => {
    setIsListening((prev) => !prev);
    // In a real app, you would start/stop the SpeechRecognition API here.
    if (!isListening) {
      // Mock user speaking
      setInterimTranscript("I was thinking about my garden...")
      setTimeout(() => {
        const userMessage = "I was thinking about my garden, it's been a while since I've been out there.";
        setMessages((prev) => [
          ...prev,
          { id: Date.now(), text: userMessage, sender: 'user' },
        ]);
        setInterimTranscript("");
        // Mock AI response
        setTimeout(() => {
            const aiResponse = "Oh, that sounds lovely! What kind of flowers do you have in your garden? I bet they are beautiful this time of year.";
            setMessages((prev) => [
                ...prev,
                { id: Date.now() + 1, text: aiResponse, sender: 'ai' },
            ]);
        }, 1500)
      }, 2000);
    } else {
        setInterimTranscript("");
    }
  };

  useEffect(() => {
    // Auto-scroll to the bottom
    if (scrollAreaRef.current) {
        const viewport = scrollAreaRef.current.querySelector('div[data-radix-scroll-area-viewport]');
        if (viewport) {
            viewport.scrollTop = viewport.scrollHeight;
        }
    }
  }, [messages]);

  return (
    <div className="flex h-screen w-full flex-col bg-accent">
      <header className="p-4 border-b bg-background/50 backdrop-blur-sm">
        <Logo />
      </header>
      <main className="flex-1 p-4 md:p-6 flex flex-col">
        <ScrollArea className="flex-1" ref={scrollAreaRef}>
          <div className="space-y-6 pr-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={cn(
                  'flex items-start gap-3',
                  message.sender === 'user' ? 'justify-end' : 'justify-start'
                )}
              >
                {message.sender === 'ai' && (
                  <Avatar>
                    <AvatarFallback>{personaName.charAt(0)}</AvatarFallback>
                  </Avatar>
                )}
                <div
                  className={cn(
                    'max-w-xs md:max-w-md lg:max-w-2xl rounded-2xl p-4 text-lg',
                    message.sender === 'user'
                      ? 'bg-primary/80 text-primary-foreground rounded-br-none'
                      : 'bg-background rounded-bl-none shadow'
                  )}
                >
                  <p>{message.text}</p>
                </div>
              </div>
            ))}
             {interimTranscript && (
              <div className="flex items-start gap-3 justify-end">
                <div className="max-w-xs md:max-w-md lg:max-w-2xl rounded-2xl p-4 text-lg bg-primary/40 text-primary-foreground/80 rounded-br-none">
                  <p className="italic">{interimTranscript}</p>
                </div>
              </div>
            )}
          </div>
        </ScrollArea>
      </main>
      <footer className="flex flex-col items-center justify-center gap-4 border-t bg-background/50 p-4 backdrop-blur-sm">
        <p className="text-muted-foreground text-lg">
          {isListening ? 'Listening...' : 'Tap the microphone to talk'}
        </p>
        <Button
          onClick={handleToggleListening}
          size="icon"
          className={cn(
            'h-24 w-24 rounded-full shadow-lg transition-all duration-300 ease-in-out',
            isListening ? 'bg-destructive hover:bg-destructive/90 scale-110' : 'bg-primary hover:bg-primary/90'
          )}
        >
          {isListening ? (
            <MicOff className="h-12 w-12" />
          ) : (
            <Mic className="h-12 w-12" />
          )}
          <span className="sr-only">
            {isListening ? 'Stop listening' : 'Start listening'}
          </span>
        </Button>
      </footer>
    </div>
  );
}
