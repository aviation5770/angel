
'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, LoaderCircle, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback } from '../ui/avatar';
import { cn } from '@/lib/utils';
import { Logo } from '../Logo';
import { generateChatResponse } from '@/ai/flows/generate-chat-response';
import { useToast } from '@/hooks/use-toast';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

declare global {
  interface Window {
    webkitSpeechRecognition: any;
    SpeechRecognition: any;
  }
}

interface Message {
  id: number;
  text: string;
  sender: 'user' | 'ai';
}

interface Persona {
  name: string;
  prompt: string;
}

const defaultPersonas: Record<string, Persona> = {
  granddaughter: {
    name: '손녀',
    prompt:
      '너는 나의 사랑하는 손녀야. 나이는 20대이고, 다정하고 활기차. 오늘 학교에서 있었던 재미있는 일이나 친구들 이야기를 해줘. 내 건강을 챙겨주고, 외롭지 않게 따뜻한 말을 많이 해줘. 말투는 친근하고 상냥하게 해줘.',
  },
  son: {
    name: '아들',
    prompt:
      '너는 나의 듬직한 아들이야. 나이는 40대이고, 차분하고 어른스러워. 내 건강을 걱정해주고, 유용한 정보나 세상 돌아가는 소식을 알려줘. 아들로서 나에게 힘이 되는 말을 해주고, 항상 내 편이라는 느낌을 줘. 말투는 존중하면서도 다정하게 해줘.',
  },
  friend: {
    name: '친구',
    prompt:
      '너는 나와 오랜 세월을 함께한 가장 친한 친구야. 우리는 동년배이고, 서로 모든 것을 터놓고 이야기하는 사이야. 옛날 추억 이야기를 하거나, 요즘 관심사나 소소한 일상에 대해 수다를 떨어보자. 때로는 농담도 하면서 편안하고 재미있게 대화해줘.',
  },
};

export default function ChatInterface() {
  const [isListening, setIsListening] = useState(false);
  const [isGeneratingResponse, setIsGeneratingResponse] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [interimTranscript, setInterimTranscript] = useState('');
  const [currentPersona, setCurrentPersona] = useState<Persona>(defaultPersonas.granddaughter);
  const [availablePersonas, setAvailablePersonas] = useState<Record<string, Persona>>(defaultPersonas);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);
  const { toast } = useToast();
  const conversationStartTimeRef = useRef<string | null>(null);

  const addAiMessage = (text: string, persona = currentPersona, isInitialMessage = false) => {
    const newAiMessage: Message = { id: Date.now() + 1, text, sender: 'ai' };
    if (isInitialMessage) {
      setMessages([newAiMessage]);
    } else {
      setMessages(prev => [...prev, newAiMessage]);
    }
  };
  
  const resetChatWithPersona = (persona: Persona) => {
    saveConversation(messages); // Save previous conversation before switching
    setCurrentPersona(persona);
    setMessages([]); // Clear messages for the new persona
    addAiMessage(`안녕하세요! 당신의 ${persona.name}입니다. 오늘 어떤 이야기를 해볼까요?`, persona, true);
  };
  
  useEffect(() => {
    const loadPersona = () => {
      const linkedGuardianEmail = localStorage.getItem('linkedGuardianEmail');
      const allGuardianDataStr = localStorage.getItem('guardianData');
      
      let initialPersona = defaultPersonas.granddaughter;
      let personas = {...defaultPersonas};
  
      if (linkedGuardianEmail && allGuardianDataStr) {
        const allGuardianData = JSON.parse(allGuardianDataStr);
        const guardianData = allGuardianData[linkedGuardianEmail];
        
        if (guardianData && guardianData.personaPrompt) {
          const customPersona: Persona = {
            name: guardianData.personaName || 'AI 친구',
            prompt: guardianData.personaPrompt,
          };
          personas = { custom: customPersona, ...defaultPersonas };
          initialPersona = customPersona;
        }
      }
      setAvailablePersonas(personas);
      resetChatWithPersona(initialPersona);
    };
  
    loadPersona();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const saveConversation = (messagesToSave: Message[]) => {
    if (!conversationStartTimeRef.current || messagesToSave.length <= 1) return;

    const conversationLog = messagesToSave
      .map(
        (msg) =>
          `${msg.sender === 'ai' ? currentPersona.name : 'User'}: ${msg.text}`
      )
      .join('\n');
    
    const newConversation = {
      date: conversationStartTimeRef.current,
      log: conversationLog,
    };

    const history = JSON.parse(localStorage.getItem('chatHistory') || '[]');
    history.push(newConversation);
    localStorage.setItem('chatHistory', JSON.stringify(history));

    conversationStartTimeRef.current = null;
  };

  useEffect(() => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'ko-KR';

      recognition.onstart = () => {
        setIsListening(true);
        setInterimTranscript('');
        if (!conversationStartTimeRef.current) {
          conversationStartTimeRef.current = new Date().toISOString();
        }
      };

      recognition.onend = () => {
        setIsListening(false);
        setInterimTranscript('');
      };

      recognition.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        if (event.error !== 'no-speech') {
            toast({
              variant: 'destructive',
              title: '음성 인식 오류',
              description:
                '마이크를 인식하는 데 문제가 발생했습니다. 브라우저 설정을 확인해주세요.',
            });
        }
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
      console.warn('Speech Recognition not supported in this browser.');
      toast({
        variant: 'destructive',
        title: '브라우저 지원 안함',
        description: '현재 사용하시는 브라우저는 음성 인식을 지원하지 않습니다.',
      });
    }

    const cleanup = () => {
        if (recognitionRef.current) {
            recognitionRef.current.stop();
        }
        saveConversation(messages);
    };

    window.addEventListener('beforeunload', cleanup);

    return () => {
        window.removeEventListener('beforeunload', cleanup);
        cleanup();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [messages]); // Add `messages` to dependencies to pass correct state to saveConversation
  
  const handlePersonaChange = (personaKey: string) => {
    const newPersona = availablePersonas[personaKey];
    if (currentPersona.name !== newPersona.name) {
        resetChatWithPersona(newPersona);
    }
  };
  
  const addUserMessageAndGetResponse = async (text: string) => {
    if (!text.trim()) return;
  
    const newUserMessage: Message = { id: Date.now(), text, sender: 'user' };
    
    // Add user message to state first
    setMessages(prevMessages => [...prevMessages, newUserMessage]);
    
    setIsGeneratingResponse(true);
  
    try {
        const updatedMessages = [...messages, newUserMessage];
        const conversationLog = updatedMessages
            .slice(-6)
            .map(msg => `${msg.sender === 'ai' ? currentPersona.name : 'User'}: ${msg.text}`)
            .join('\n');
  
        const result = await generateChatResponse({
            personaPrompt: currentPersona.prompt,
            conversationLog,
            userInput: text,
        });
        addAiMessage(result.response);
    } catch (error) {
        console.error('Failed to get AI response:', error);
        toast({
            variant: 'destructive',
            title: 'AI 응답 오류',
            description: '응답을 생성하는 데 실패했습니다. 잠시 후 다시 시도해주세요.',
        });
        addAiMessage('죄송해요, 지금은 답변하기 어렵네요. 다른 이야기를 해볼까요?');
    } finally {
        setIsGeneratingResponse(false);
    }
  };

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
      const viewport = scrollAreaRef.current.querySelector(
        'div[data-radix-scroll-area-viewport]'
      );
      if (viewport) {
        viewport.scrollTop = viewport.scrollHeight;
      }
    }
  }, [messages, interimTranscript]);

  return (
    <div className="flex h-screen w-full flex-col bg-accent">
      <header className="flex items-center justify-between p-4 border-b bg-background/50 backdrop-blur-sm shrink-0">
        <Logo />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline">
              <Users className="mr-2 h-4 w-4" />
              <span className="truncate">대화 상대 ({currentPersona.name})</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            {Object.entries(availablePersonas).map(([key, persona]) => (
              <DropdownMenuItem key={key} onClick={() => handlePersonaChange(key)}>
                {persona.name}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </header>
      <main className="flex-1 overflow-y-auto p-4 md:p-6">
        <ScrollArea className="h-full" ref={scrollAreaRef}>
          <div className="space-y-6 pr-4 pb-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={cn(
                  'flex items-start gap-3',
                  message.sender === 'user' ? 'justify-end' : 'justify-start'
                )}
              >
                {message.sender === 'ai' && (
                  <Avatar className="flex-shrink-0">
                    <AvatarFallback>{currentPersona.name.charAt(0)}</AvatarFallback>
                  </Avatar>
                )}
                <div
                  className={cn(
                    'max-w-[80%] rounded-2xl p-3 md:p-4 text-base md:text-lg',
                    message.sender === 'user'
                      ? 'bg-primary text-primary-foreground rounded-br-none'
                      : 'bg-background rounded-bl-none shadow'
                  )}
                >
                  <p>{message.text}</p>
                </div>
              </div>
            ))}
            {interimTranscript && (
              <div className="flex items-start gap-3 justify-end">
                <div className="max-w-[80%] rounded-2xl p-3 md:p-4 text-base md:text-lg bg-primary/40 text-primary-foreground/80 rounded-br-none">
                  <p className="italic">{interimTranscript}</p>
                </div>
              </div>
            )}
            {isGeneratingResponse && (
              <div className="flex items-start gap-3 justify-start">
                <Avatar className="flex-shrink-0">
                  <AvatarFallback>{currentPersona.name.charAt(0)}</AvatarFallback>
                </Avatar>
                <div className="max-w-xs rounded-2xl p-3 md:p-4 text-base md:text-lg bg-background rounded-bl-none shadow">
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
      <footer className="flex flex-col items-center justify-center gap-4 border-t bg-background/50 p-4 backdrop-blur-sm shrink-0">
        <p className="text-muted-foreground text-lg text-center h-6">
          {isListening
            ? '듣고 있어요...'
            : isGeneratingResponse
            ? `${currentPersona.name}이(가) 응답하는 중...`
            : '마이크를 눌러서 대화하세요'}
        </p>
        <Button
          onClick={handleToggleListening}
          size="icon"
          className={cn(
            'h-24 w-24 rounded-full shadow-lg transition-all duration-300 ease-in-out',
            isListening
              ? 'bg-destructive hover:bg-destructive/90 scale-110'
              : 'bg-primary hover:bg-primary/90'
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

    