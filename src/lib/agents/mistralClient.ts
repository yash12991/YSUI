export async function callMistral(prompt: string, systemInstruction?: string): Promise<string> {
  const apiKey = process.env.MISTRAL_API_KEY;
  if (!apiKey) {
    throw new Error('MISTRAL_API_KEY environment variable is not set');
  }

  const models = [...new Set([
    process.env.MISTRAL_MODEL || 'codestral-latest',
    'mistral-small-latest',
  ])];

  const messages: { role: 'system' | 'user'; content: string }[] = [];
  if (systemInstruction) {
    messages.push({ role: 'system', content: systemInstruction });
  }
  messages.push({ role: 'user', content: prompt });

  let lastError: unknown;
  for (const model of models) {
    const res = await fetch('https://api.mistral.ai/v1/chat/completions', {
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

    lastError = new Error(data?.message || `Mistral API error (${res.status})`);
    if (res.status !== 404 && res.status !== 503 && res.status !== 429) {
      throw lastError;
    }
  }

  throw lastError instanceof Error ? lastError : new Error('Mistral API request failed');
}
