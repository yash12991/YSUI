// ============================================
// AGENT STEP 1: PLANNER
// Interprets user intent → Chooses layout → Selects components → Outputs structured plan
// ============================================

import { PlannerOutput } from '@/types';
import { callAI } from './aiProvider';
import { getComponentDescriptions } from '../validation';

// ---- PROMPT TEMPLATE ----

const PLANNER_SYSTEM_PROMPT = `You plan a React interface from a user request. Choose the simplest layout that supports the primary task.

Return JSON only: {"layout":"...", "components":[{"type":"Card","props":{},"children":[]}], "reasoning":"..."}.
Layouts: single-column, two-column, sidebar-layout, dashboard, centered, full-width, landing-page, form-page, app-shell.
Use the library component names below when useful. Components are suggestions; the generator can create semantic HTML and custom components. Do not add navigation, metrics, charts or cards unless the task calls for them. Preserve the user's specific content, visual preferences and interactions. Use realistic sample data and concise labels. Avoid decorative emoji.

${getComponentDescriptions()}`;

export async function runPlanner(userPrompt: string): Promise<PlannerOutput> {
  const userMessage = `User wants: "${userPrompt}"

Create the best component plan to build exactly what they asked for.
- Choose the layout that fits the request (see the layout selection guide in your system prompt)
- Match the complexity to the request (simple requests = fewer components)
- Use realistic sample data
- Output ONLY the JSON plan, no other text.`;

  const response = await callAI(userMessage, PLANNER_SYSTEM_PROMPT);

  let cleanResponse = response.trim();
  if (cleanResponse.startsWith('`')) {
    cleanResponse = cleanResponse.replace(/^`{3}(?:json)?\s*\n?/, '').replace(/\n?`{3}\s*$/, '');
  }

  try {
    const plan: PlannerOutput = JSON.parse(cleanResponse);

    if (!plan.layout || !plan.components || !Array.isArray(plan.components)) {
      throw new Error('Invalid plan structure: missing layout or components');
    }

    const validLayouts = ['single-column', 'two-column', 'sidebar-layout', 'dashboard', 'centered', 'full-width', 'landing-page', 'form-page', 'app-shell'];
    if (!validLayouts.includes(plan.layout)) {
      plan.layout = 'single-column';
    }

    if (!plan.reasoning) {
      plan.reasoning = 'Plan generated based on user intent.';
    }

    return plan;
  } catch (error) {
    console.error('[Planner] JSON parse error:', error);
    console.error('[Planner] Raw response:', cleanResponse);

    // Keep the original request available to the generator even if planning fails.
    return { layout: 'single-column', components: [], reasoning: 'Use the original request to choose the layout.' };
  }
}
