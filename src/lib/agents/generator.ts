import { PlannerOutput, GeneratorOutput, ComponentType } from '@/types';
import { callAI } from './aiProvider';
import { getComponentDescriptions } from '../validation';
import { UI_DESIGN_BRIEF } from '../design/brief';

const ALL_COMPONENTS: ComponentType[] = [
  'Button', 'Card', 'Input', 'Table', 'Modal', 'Sidebar', 'Navbar',
  'Chart', 'Badge', 'Avatar', 'Progress', 'Stat', 'Alert', 'Toggle',
  'Tabs', 'Divider', 'Select',
];

const GENERATOR_SYSTEM_PROMPT = `You are a product designer and React engineer. Build a polished, usable interface for the user's actual request.

${UI_DESIGN_BRIEF}

Implementation:
- Return a JSON object with "reasoning", "mainCode" (complete TSX), and "componentList" (library component names actually used).
- Start TSX with 'use client'; export default function GeneratedUI().
- Import React and hooks from 'react'. Library components may be imported from '@/components/ui'; use them only when their styling and behavior fit. Prefer semantic HTML and locally defined components when the library limits the design.
- Define custom components with distinct names that do not shadow library components. Include a scoped CSS string in a <style> element for responsive styling, states and design tokens. The preview does not provide Tailwind.
- Keep all code and data in this file. No external imports besides React and the UI library. Do not use eval, network requests, or raw HTML injection.
- Implement meaningful local state for the primary workflow. Use labels and accessible controls.
- Return valid JSON only, without markdown fences.

Optional library components:
${getComponentDescriptions()}`;

export async function runGenerator(plan: PlannerOutput, userPrompt: string): Promise<GeneratorOutput> {
  const userMessage = `Original request (highest priority):
${userPrompt}

Suggested plan (adapt it to the request when needed):
${JSON.stringify(plan, null, 2)}

Build the complete interface. Return JSON with mainCode, componentList and reasoning.`;

  const response = await callAI(userMessage, GENERATOR_SYSTEM_PROMPT);
  try {
    return parseGeneratorResponse(response, plan);
  } catch {
    const retry = await callAI(
      userMessage + '\nReturn a complete component in valid JSON. Keep the code concise and escape newlines and quotes in mainCode.',
      GENERATOR_SYSTEM_PROMPT
    );
    return parseGeneratorResponse(retry, plan);
  }
}

function parseGeneratorResponse(response: string, _plan: PlannerOutput): GeneratorOutput {
  const clean = response.trim().replace(/^`{3}(?:json|tsx|jsx)?\s*\n?/i, '').replace(/\n?`{3}\s*$/, '');
  let parsed: { mainCode?: unknown; componentList?: unknown };
  try {
    parsed = JSON.parse(clean);
  } catch {
    // Some providers return TSX directly. Accept it only when it is clearly a component.
    if (/export\s+default/.test(clean) && /<[a-zA-Z]/.test(clean) && !clean.startsWith('{')) {
      return { code: sanitizeGeneratedCode(clean), componentList: extractUsedComponents(clean) };
    }
    throw new Error('The model returned an invalid UI response');
  }
  if (typeof parsed.mainCode !== 'string' || !/<[a-zA-Z]/.test(parsed.mainCode) || !/export\s+default/.test(parsed.mainCode)) {
    throw new Error('The model returned an incomplete UI component');
  }
  const componentList = Array.isArray(parsed.componentList)
    ? parsed.componentList.filter((c): c is ComponentType => ALL_COMPONENTS.includes(c as ComponentType))
    : extractUsedComponents(parsed.mainCode);
  return { code: sanitizeGeneratedCode(parsed.mainCode), componentList };
}

function sanitizeGeneratedCode(code: string): string {
  let c = code.trim();
  // Strip bare 'use client;' or "use client;" lines (AI sometimes emits them without quotes)
  c = c.replace(/^['"]?use client['"]?;\s*\n/gm, '');
  if (!c.startsWith("'use client'") && !c.startsWith('"use client"')) {
    c = `'use client';\n${c}`;
  }
  if (!c.includes("from 'react'") && !c.includes('from "react"')) {
    c = c.replace("'use client';\n", "'use client';\nimport React from 'react';\n");
  }
  if (!c.includes('export default')) {
    c = c.replace(/^(export )?function GeneratedUI/m, 'export default function GeneratedUI');
    if (!c.includes('export default')) c += '\nexport default GeneratedUI;';
  }
  return c;
}

function extractUsedComponents(code: string): ComponentType[] {
  return ALL_COMPONENTS.filter(comp => new RegExp(`<${comp}[\\s/>{]`).test(code));
}
