'use client';

import { useState, useRef, useEffect } from 'react';
import { sendAiMessage } from '@/lib/geminiClient';
import { buildSystemPrompt } from '@/lib/aiContextBuilder';
import { Send, Bot, User, Sparkles, Loader2 } from 'lucide-react';

interface Message {
    role: 'user' | 'ai';
    content: string;
}

const quickPrompts = [
    'What workout should I do today?',
    'Analyze my last week of training',
    'How can I increase my bench press?',
    'Give me nutrition advice',
    'Create a 3-day workout plan',
];

export default function AiCoachPage() {
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const sendMessage = async (text: string) => {
        if (!text.trim() || isLoading) return;

        const userMessage: Message = { role: 'user', content: text.trim() };
        setMessages((prev) => [...prev, userMessage]);
        setInput('');
        setIsLoading(true);

        try {
            const systemPrompt = await buildSystemPrompt();
            const response = await sendAiMessage({
                systemPrompt,
                userMessage: text.trim(),
            });

            const aiMessage: Message = {
                role: 'ai',
                content: response.error
                    ? `⚠️ ${response.error}`
                    : response.text,
            };
            setMessages((prev) => [...prev, aiMessage]);
        } catch {
            setMessages((prev) => [
                ...prev,
                { role: 'ai', content: '⚠️ Failed to get a response. Please try again.' },
            ]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        sendMessage(input);
    };

    return (
        <div className="flex h-screen flex-col" style={{ paddingBottom: 'calc(5rem + env(safe-area-inset-bottom, 0))' }}>
            {/* Header */}
            <div className="border-b border-white/5 bg-[#0a0a0f] px-4 pb-3 pt-4">
                <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600">
                        <Bot className="h-5 w-5 text-white" />
                    </div>
                    <div>
                        <h1 className="text-lg font-bold text-white">AI Coach</h1>
                        <p className="text-xs text-gray-500">Powered by Gemini</p>
                    </div>
                </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-4 py-4">
                {messages.length === 0 ? (
                    <div className="flex h-full flex-col items-center justify-center">
                        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500/20 to-purple-600/20">
                            <Sparkles className="h-8 w-8 text-indigo-400" />
                        </div>
                        <h2 className="mb-1 text-lg font-semibold text-white">Your AI Fitness Coach</h2>
                        <p className="mb-6 text-center text-sm text-gray-500 max-w-xs">
                            Ask me about workouts, nutrition, or training advice. I&apos;ll use your data to give personalized recommendations.
                        </p>

                        {/* Quick prompts */}
                        <div className="flex flex-wrap justify-center gap-2 max-w-sm">
                            {quickPrompts.map((prompt) => (
                                <button
                                    key={prompt}
                                    onClick={() => sendMessage(prompt)}
                                    className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs text-gray-400 transition hover:border-indigo-500/30 hover:bg-white/[0.06] hover:text-white"
                                >
                                    {prompt}
                                </button>
                            ))}
                        </div>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {messages.map((msg, i) => (
                            <div
                                key={i}
                                className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                            >
                                {msg.role === 'ai' && (
                                    <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600">
                                        <Bot className="h-3.5 w-3.5 text-white" />
                                    </div>
                                )}
                                <div
                                    className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${msg.role === 'user'
                                            ? 'bg-indigo-600 text-white'
                                            : 'border border-white/5 bg-white/[0.04] text-gray-200'
                                        }`}
                                >
                                    {msg.role === 'ai' ? (
                                        <div className="whitespace-pre-wrap">{msg.content}</div>
                                    ) : (
                                        msg.content
                                    )}
                                </div>
                                {msg.role === 'user' && (
                                    <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-lg bg-white/10">
                                        <User className="h-3.5 w-3.5 text-gray-400" />
                                    </div>
                                )}
                            </div>
                        ))}
                        {isLoading && (
                            <div className="flex gap-3">
                                <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600">
                                    <Bot className="h-3.5 w-3.5 text-white" />
                                </div>
                                <div className="rounded-2xl border border-white/5 bg-white/[0.04] px-4 py-3">
                                    <Loader2 className="h-4 w-4 animate-spin text-indigo-400" />
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>
                )}
            </div>

            {/* Input */}
            <div className="border-t border-white/5 bg-[#0a0a0f] px-4 py-3">
                <form onSubmit={handleSubmit} className="flex gap-2">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Ask your AI coach..."
                        className="flex-1 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white outline-none placeholder:text-gray-600 focus:border-indigo-500/50"
                        disabled={isLoading}
                    />
                    <button
                        type="submit"
                        disabled={!input.trim() || isLoading}
                        className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-600 text-white transition hover:bg-indigo-500 disabled:opacity-30 active:scale-95"
                    >
                        <Send className="h-4 w-4" />
                    </button>
                </form>
            </div>
        </div>
    );
}
