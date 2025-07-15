'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Bot } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { cn } from '@/lib/utils';
import { Logo } from '../Logo';

// Extend the window object to include webkitSpeechRecognition
declare global {
  interface Window {
    webkitSpeechRecognition: any;
  }
}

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
  const recognitionRef = useRef<any>(null);

  const personaName = "Jamie"; // This would be fetched from the guardian's settings

  useEffect(() => {
    // Initialize SpeechRecognition
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'ko-KR'; // Set to Korean, can be changed

      recognition.onstart = () => {
        setIsListening(true);
        setInterimTranscript('');
      };

      recognition.onend = () => {
        setIsListening(false);
        setInterimTranscript('');
      };

      recognition.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
      };

      recognition.onresult = (event: any) => {
        let finalTranscript = '';
        let currentInterim = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          } else {
            currentInterim += event.results[i][0].transcript;
          }
        }
        
        setInterimTranscript(currentInterim);

        if (finalTranscript) {
           addUserMessage(finalTranscript);
           // In a real app, you would send this to the AI and get a response
           setTimeout(() => {
             addAiMessage("That's very interesting! Tell me more.");
           }, 1000);
        }
      };
      
      recognitionRef.current = recognition;
    } else {
        console.warn("Speech Recognition not supported in this browser.");
    }

    // Greet the user when the chat loads
    addAiMessage(`Hi! It's your friend, ${personaName}. What would you like to talk about today?`);

  }, [personaName]);

  const addUserMessage = (text: string) => {
    setMessages((prev) => [
      ...prev,
      { id: Date.now(), text, sender: 'user' },
    ]);
  };

  const addAiMessage = (text: string) => {
     setMessages((prev) => [
      ...prev,
      { id: Date.now() + 1, text, sender: 'ai' },
    ]);
  }

  const handleToggleListening = () => {
    if (recognitionRef.current) {
        if (isListening) {
            recognitionRef.current.stop();
        } else {
            recognitionRef.current.start();
        }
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
  }, [messages, interimTranscript]);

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
          {isListening ? '듣고 있어요...' : '마이크를 눌러서 대화하세요'}
        </p>
        <Button
          onClick={handleToggleListening}
          size="icon"
          className={cn(
            'h-24 w-24 rounded-full shadow-lg transition-all duration-300 ease-in-out',
            isListening ? 'bg-destructive hover:bg-destructive/90 scale-110' : 'bg-primary hover:bg-primary/90'
          )}
          disabled={!recognitionRef.current}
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
