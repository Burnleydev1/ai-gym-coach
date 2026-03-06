import { GoogleGenerativeAI } from '@google/generative-ai';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
    try {
        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey) {
            return NextResponse.json(
                { error: 'GEMINI_API_KEY is not configured on the server.' },
                { status: 500 }
            );
        }

        const body = await request.json();
        const { systemPrompt, userMessage } = body;

        if (!userMessage) {
            return NextResponse.json(
                { error: 'userMessage is required.' },
                { status: 400 }
            );
        }

        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({
            model: 'gemini-1.5-flash',
            systemInstruction: systemPrompt || 'You are a helpful AI fitness coach.',
        });

        const result = await model.generateContent(userMessage);
        const text = result.response.text();

        return NextResponse.json({ text });
    } catch (err) {
        console.error('AI proxy error:', err);
        return NextResponse.json(
            { error: err instanceof Error ? err.message : 'Unknown AI error' },
            { status: 500 }
        );
    }
}
