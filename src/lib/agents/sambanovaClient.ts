export async function callSambaNova(prompt: string, systemInstruction?: string): Promise<string> {
  const apiKey = process.env.SAMBANOVA_API_KEY;
  if (!apiKey) {
    throw new Error('SAMBANOVA_API_KEY environment variable is not set');
  }

  const models = [...new Set([
    process.env.SAMBANOVA_MODEL || 'gpt-oss-120b',
    'MiniMax-M3.1-Flash',
    'gemma-4-31B-it',
  ])];

  const messages: { role: 'system' | 'user'; content: string }[] = [];
  if (systemInstruction) {
    messages.push({ role: 'system', content: systemInstruction });
  }
  messages.push({ role: 'user', content: prompt });

  let lastError: unknown;
  for (const model of models) {
    const res = await fetch('https://api.sambanova.ai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({ model, messages, temperature: 0.7 }),
    });

    const data = await res.json();
    if (res.ok && data?.choices?.[0]?.message?.content) {
      return data.choices[0].message.content;
    }

    lastError = new Error(data?.error?.message || `SambaNova API error (${res.status})`);
    if (res.status !== 404 && res.status !== 503 && res.status !== 429) {
      throw lastError;
    }
  }

  throw lastError instanceof Error ? lastError : new Error('SambaNova API request failed');
}
