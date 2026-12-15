import { NextRequest, NextResponse } from 'next/server'
import { getCommunityComponentById } from '@/lib/db/queries'
import { callAI } from '@/lib/agents/aiProvider'

export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const component = await getCommunityComponentById(id)

    if (!component) {
      return NextResponse.json(
        { success: false, error: 'Component not found' },
        { status: 404 }
      )
    }

    const components = JSON.parse(component.componentList || '[]') as string[]
    const snippet = component.code.slice(0, 1800)

    const fallbackPrompt = `Build a ${component.layout} UI titled "${component.title}"${
      components.length ? ` using ${components.join(', ')}` : ''
    } with interactive controls, responsive layout, and modern styling.`

    try {
      const generated = await callAI(
        `Title: ${component.title}\nLayout: ${component.layout}\nComponents: ${components.join(', ') || 'Custom HTML/CSS'}\nCode snippet:\n${snippet}`,
        'Write a concise, reusable 2-3 sentence AI prompt that another developer can paste to recreate or remix this exact UI (mentioning its purpose, layout, color mood, and key interactive elements). Return ONLY the prompt text, no quotes or markdown.'
      )
      const promptText = generated.trim() || fallbackPrompt
      return NextResponse.json({ success: true, prompt: promptText })
    } catch {
      return NextResponse.json({ success: true, prompt: component.prompt || fallbackPrompt })
    }
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Failed to generate prompt' },
      { status: 500 }
    )
  }
}
