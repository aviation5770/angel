'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Bot, LoaderCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { cn } from '@/lib/utils';
import { Logo } from '../Logo';
import { generateChatResponse } from '@/ai/flows/generate-chat-response';
import { useToast } from '@/hooks/use-toast';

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
  const [isGeneratingResponse, setIsGeneratingResponse] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [interimTranscript, setInterimTranscript] = useState('');
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);
  const { toast } = useToast();

  // This would be fetched from the guardian's settings.
  // Using a detailed default persona for now.
  const personaPrompt =
    'You are Jamie, a 28-year-old grandchild. You are warm, patient, and a good listener with a sense of humor. You love talking about gardening, classic movies, and reading. Your communication style is informal and friendly.';
  const personaName = "Jamie"; 

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'ko-KR'; 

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
        toast({
          variant: 'destructive',
          title: '음성 인식 오류',
          description: '마이크를 인식하는 데 문제가 발생했습니다. 브라우저 설정을 확인해주세요.',
        });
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
           addUserMessageAndGetResponse(finalTranscript);
        }
      };
      
      recognitionRef.current = recognition;
    } else {
        console.warn("Speech Recognition not supported in this browser.");
        toast({
          variant: 'destructive',
          title: '브라우저 지원 안함',
          description: '현재 사용하시는 브라우저는 음성 인식을 지원하지 않습니다.',
        });
    }

    addAiMessage(`안녕하세요! 친구 ${personaName}입니다. 오늘 어떤 이야기를 해볼까요?`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [personaName]);

  const addUserMessageAndGetResponse = async (text: string) => {
    if (!text.trim()) return;

    const newUserMessage: Message = { id: Date.now(), text, sender: 'user' };
    setMessages(prev => [...prev, newUserMessage]);
    setIsGeneratingResponse(true);

    try {
      const conversationLog = [...messages, newUserMessage]
        .slice(-6) // Get last 6 messages for context
        .map(msg => `${msg.sender === 'ai' ? personaName : 'User'}: ${msg.text}`)
        .join('\n');

      const result = await generateChatResponse({
        personaPrompt,
        conversationLog,
        userInput: text,
      });

      addAiMessage(result.response);
    } catch (error) {
      console.error("Failed to get AI response:", error);
      toast({
        variant: 'destructive',
        title: 'AI 응답 오류',
        description: '응답을 생성하는 데 실패했습니다. 잠시 후 다시 시도해주세요.',
      });
      // Add a generic fallback response
      addAiMessage("죄송해요, 지금은 답변하기 어렵네요. 다른 이야기를 해볼까요?");
    } finally {
        setIsGeneratingResponse(false);
    }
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
            {isGeneratingResponse && (
               <div className="flex items-start gap-3 justify-start">
                  <Avatar>
                    <AvatarFallback>{personaName.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div className="max-w-xs md:max-w-md lg:max-w-2xl rounded-2xl p-4 text-lg bg-background rounded-bl-none shadow">
                    <div className="flex items-center gap-2 text-muted-foreground">
                        <LoaderCircle className="w-5 h-5 animate-spin" />
                        <span>생각 중...</span>
                    </div>
                  </div>
              </div>
            )}
          </div>
        </ScrollArea>
      </main>
      <footer className="flex flex-col items-center justify-center gap-4 border-t bg-background/50 p-4 backdrop-blur-sm">
        <p className="text-muted-foreground text-lg">
          {isListening ? '듣고 있어요...' : isGeneratingResponse ? 'AI가 응답하는 중...' : '마이크를 눌러서 대화하세요'}
        </p>
        <Button
          onClick={handleToggleListening}
          size="icon"
          className={cn(
            'h-24 w-24 rounded-full shadow-lg transition-all duration-300 ease-in-out',
            isListening ? 'bg-destructive hover:bg-destructive/90 scale-110' : 'bg-primary hover:bg-primary/90'
          )}
          disabled={!recognitionRef.current || isGeneratingResponse}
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
