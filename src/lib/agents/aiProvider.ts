import { callGemini } from './geminiClient';
import { callGroq } from './groqClient';
import { callMistral } from './mistralClient';
import { callSambaNova } from './sambanovaClient';
import { callOpenRouter, callMinimax, getLastProvider } from './openrouterClient';
import { callOpencode } from './opencodeClient';

type AIProvider = 'gemini' | 'groq' | 'mistral' | 'sambanova' | 'openrouter' | 'minimax' | 'opencode';

const DEFAULT_PROVIDER: AIProvider = (process.env.AI_PROVIDER as AIProvider) || 'gemini';

function isConfigured(provider: AIProvider): boolean {
    switch (provider) {
        case 'gemini':
            return !!process.env.GEMINI_API_KEY && !process.env.GEMINI_API_KEY.startsWith('your_');
        case 'mistral':
            return !!process.env.MISTRAL_API_KEY && !process.env.MISTRAL_API_KEY.startsWith('your_');
        case 'sambanova':
            return !!process.env.SAMBANOVA_API_KEY && !process.env.SAMBANOVA_API_KEY.startsWith('your_');
        case 'groq':
            return !!process.env.GROQ_API_KEY && !process.env.GROQ_API_KEY.startsWith('your_');
        case 'openrouter':
            return !!process.env.OPENROUTER_API_KEY && !process.env.OPENROUTER_API_KEY.startsWith('your_');
        case 'minimax':
            return !!process.env.OPENROUTER_API_KEY;
        case 'opencode':
            return false;
    }
}

async function callSingleProvider(provider: AIProvider, prompt: string, systemInstruction?: string): Promise<string> {
    switch (provider) {
        case 'groq':
            return await callGroq(prompt, systemInstruction);
        case 'gemini':
            return await callGemini(prompt, systemInstruction);
        case 'mistral':
            return await callMistral(prompt, systemInstruction);
        case 'sambanova':
            return await callSambaNova(prompt, systemInstruction);
        case 'openrouter':
            return await callOpenRouter(prompt, systemInstruction);
        case 'minimax':
            return await callMinimax(prompt, systemInstruction);
        case 'opencode':
            return await callOpenCodeWithSystem(prompt, systemInstruction);
        default:
            return await callGemini(prompt, systemInstruction);
    }
}

export async function callAI(prompt: string, systemInstruction?: string, provider?: AIProvider): Promise<string> {
    const primary = provider || DEFAULT_PROVIDER;
    const candidates: AIProvider[] = [...new Set<AIProvider>([primary, 'gemini', 'sambanova', 'mistral', 'groq', 'openrouter'])]
        .filter((p) => p === primary || isConfigured(p));

    let lastError: unknown;
    for (const candidate of candidates) {
        try {
            return await callSingleProvider(candidate, prompt, systemInstruction);
        } catch (err) {
            lastError = err;
            console.warn(`[AI] Provider "${candidate}" failed, trying next fallback...`, err instanceof Error ? err.message : err);
        }
    }

    throw lastError;
}

async function callOpenCodeWithSystem(prompt: string, systemInstruction?: string): Promise<string> {
    const fullPrompt = systemInstruction
        ? `${systemInstruction}\n\n${prompt}`
        : prompt;
    return await callOpencode(fullPrompt);
}

export function getDefaultProvider(): AIProvider {
    return DEFAULT_PROVIDER;
}

export { getLastProvider };
