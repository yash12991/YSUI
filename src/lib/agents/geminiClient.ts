import { GoogleGenerativeAI } from '@google/generative-ai';

let genAI: GoogleGenerativeAI | null = null;

export function getGeminiClient(): GoogleGenerativeAI {
    if (!genAI) {
        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey) {
            throw new Error('GEMINI_API_KEY environment variable is not set');
        }
        genAI = new GoogleGenerativeAI(apiKey);
    }
    return genAI;
}

const FALLBACK_MODELS = [
    process.env.GEMINI_MODEL || 'gemini-3-flash-preview',
    'gemini-3.5-flash',
    'gemini-flash-latest',
    'gemini-2.5-flash',
];

export async function callGemini(prompt: string, systemInstruction?: string): Promise<string> {
    const client = getGeminiClient();
    const models = [...new Set(FALLBACK_MODELS)];
    let lastError: unknown;

    for (const modelName of models) {
        try {
            const model = client.getGenerativeModel({
                model: modelName,
                ...(systemInstruction && {
                    systemInstruction: {
                        parts: [{ text: systemInstruction }],
                        role: 'user',
                    },
                }),
            });

            const result = await model.generateContent(prompt);
            return result.response.text();
        } catch (err: unknown) {
            lastError = err;
            const status = (err as { status?: number })?.status;
            const msg = err instanceof Error ? err.message : String(err);
            const isRetryable =
                status === 503 || status === 429 || status === 404 || status === 500 ||
                /503|429|404|high demand|overloaded|unavailable/i.test(msg);
            if (!isRetryable) throw err;
            console.warn(`[Gemini] ${modelName} failed (${status ?? 'err'}), trying next fallback...`);
        }
    }

    throw lastError;
}
