'use client';

import { useState, useRef, useEffect, useMemo } from 'react';
import { sendAiMessage } from '@/lib/geminiClient';
import { buildSystemPrompt } from '@/lib/aiContextBuilder';
import { Send, Bot, User, Sparkles, Loader2 } from 'lucide-react';

function MarkdownContent({ content }: { content: string }) {
    const rendered = useMemo(() => {
        const lines = content.split('\n');
        const elements: React.ReactNode[] = [];
        let i = 0;

        while (i < lines.length) {
            const line = lines[i];

            // Headers
            if (line.startsWith('### ')) {
                elements.push(<h4 key={i} className="mt-3 mb-1 text-sm font-bold text-indigo-300">{formatInline(line.slice(4))}</h4>);
            } else if (line.startsWith('## ')) {
                elements.push(<h3 key={i} className="mt-4 mb-1 text-sm font-bold text-indigo-200">{formatInline(line.slice(3))}</h3>);
            } else if (line.startsWith('# ')) {
                elements.push(<h2 key={i} className="mt-4 mb-2 text-base font-bold text-white">{formatInline(line.slice(2))}</h2>);
            }
            // Horizontal rule
            else if (line.match(/^---+$/)) {
                elements.push(<hr key={i} className="my-3 border-white/10" />);
            }
            // List items
            else if (line.match(/^\s*[\-\*]\s/)) {
                const listItems: React.ReactNode[] = [];
                while (i < lines.length && lines[i].match(/^\s*[\-\*]\s/)) {
                    const text = lines[i].replace(/^\s*[\-\*]\s+/, '');
                    listItems.push(<li key={i} className="ml-4 mb-0.5">{formatInline(text)}</li>);
                    i++;
                }
                elements.push(<ul key={`ul-${i}`} className="my-1 list-disc pl-2 text-gray-300">{listItems}</ul>);
                continue;
            }
            // Numbered list
            else if (line.match(/^\s*\d+\.\s/)) {
                const listItems: React.ReactNode[] = [];
                while (i < lines.length && lines[i].match(/^\s*\d+\.\s/)) {
                    const text = lines[i].replace(/^\s*\d+\.\s+/, '');
                    listItems.push(<li key={i} className="ml-4 mb-0.5">{formatInline(text)}</li>);
                    i++;
                }
                elements.push(<ol key={`ol-${i}`} className="my-1 list-decimal pl-2 text-gray-300">{listItems}</ol>);
                continue;
            }
            // Empty line
            else if (line.trim() === '') {
                elements.push(<div key={i} className="h-2" />);
            }
            // Regular paragraph
            else {
                elements.push(<p key={i} className="mb-1 text-gray-200">{formatInline(line)}</p>);
            }
            i++;
        }
        return elements;
    }, [content]);

    return <div className="ai-markdown">{rendered}</div>;
}

function formatInline(text: string): React.ReactNode {
    const parts: React.ReactNode[] = [];
    let remaining = text;
    let key = 0;

    while (remaining.length > 0) {
        // Bold+Italic ***text***
        const boldItalic = remaining.match(/\*\*\*(.+?)\*\*\*/);
        if (boldItalic && boldItalic.index !== undefined) {
            if (boldItalic.index > 0) parts.push(remaining.slice(0, boldItalic.index));
            parts.push(<strong key={key++} className="font-bold italic text-white">{boldItalic[1]}</strong>);
            remaining = remaining.slice(boldItalic.index + boldItalic[0].length);
            continue;
        }
        // Bold **text**
        const bold = remaining.match(/\*\*(.+?)\*\*/);
        if (bold && bold.index !== undefined) {
            if (bold.index > 0) parts.push(remaining.slice(0, bold.index));
            parts.push(<strong key={key++} className="font-semibold text-white">{bold[1]}</strong>);
            remaining = remaining.slice(bold.index + bold[0].length);
            continue;
        }
        // Italic *text*
        const italic = remaining.match(/\*(.+?)\*/);
        if (italic && italic.index !== undefined) {
            if (italic.index > 0) parts.push(remaining.slice(0, italic.index));
            parts.push(<em key={key++} className="italic text-gray-300">{italic[1]}</em>);
            remaining = remaining.slice(italic.index + italic[0].length);
            continue;
        }
        // Inline code `text`
        const codePattern = new RegExp('`([^`]+)`');
        const code = remaining.match(codePattern);
        if (code && code.index !== undefined) {
            if (code.index > 0) parts.push(remaining.slice(0, code.index));
            parts.push(<code key={key++} className="rounded bg-white/10 px-1 py-0.5 text-xs text-indigo-300">{code[1]}</code>);
            remaining = remaining.slice(code.index + code[0].length);
            continue;
        }
        parts.push(remaining);
        break;
    }
    return parts.length === 1 ? parts[0] : <>{parts}</>;
}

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
                                        <MarkdownContent content={msg.content} />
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
