export interface AiRequest {
    systemPrompt: string;
    userMessage: string;
}

export interface AiResponse {
    text: string;
    error?: string;
}

export async function sendAiMessage(request: AiRequest): Promise<AiResponse> {
    try {
        const res = await fetch('/api/ai', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(request),
        });

        if (!res.ok) {
            const errBody = await res.json().catch(() => ({}));
            return {
                text: '',
                error: errBody.error || `AI service error (${res.status})`,
            };
        }

        const data = await res.json();
        return { text: data.text };
    } catch (err) {
        return {
            text: '',
            error: err instanceof Error ? err.message : 'Network error — are you online?',
        };
    }
}
