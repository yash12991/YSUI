export interface ThemePreset {
  id: string
  name: string
  primary: string
  secondary: string
  rgb: string
}

export const THEME_PRESETS: ThemePreset[] = [
  { id: 'indigo', name: 'Indigo', primary: '#6366f1', secondary: '#8b5cf6', rgb: '99,102,241' },
  { id: 'cyan', name: 'Cyan', primary: '#06b6d4', secondary: '#3b82f6', rgb: '6,182,212' },
  { id: 'emerald', name: 'Emerald', primary: '#10b981', secondary: '#059669', rgb: '16,185,129' },
  { id: 'amber', name: 'Amber', primary: '#f59e0b', secondary: '#ea580c', rgb: '245,158,11' },
  { id: 'rose', name: 'Rose', primary: '#f43f5e', secondary: '#ec4899', rgb: '244,63,94' },
  { id: 'violet', name: 'Violet', primary: '#8b5cf6', secondary: '#d946ef', rgb: '139,92,246' },
]

export interface ExtractedTextSlot {
  id: string
  label: string
  value: string
  rawMatch: string
}

/** Extract editable heading/button/copy slots from generated TSX or HTML code without AI */
export function extractTextSlots(code: string): ExtractedTextSlot[] {
  if (!code) return []
  const slots: ExtractedTextSlot[] = []
  const seen = new Set<string>()

  const patterns: { label: string; regex: RegExp }[] = [
    { label: 'Main Heading (h1)', regex: /<h1[^>]*>([^<{}\n]{3,90})<\/h1>/g },
    { label: 'Subheading (h2)', regex: /<h2[^>]*>([^<{}\n]{3,90})<\/h2>/g },
    { label: 'Button Label', regex: /<Button[^>]*>([^<{}\n]{2,50})<\/Button>/g },
    { label: 'Badge', regex: /<Badge[^>]*>([^<{}\n]{2,50})<\/Badge>/g },
  ]

  for (const { label, regex } of patterns) {
    let match: RegExpExecArray | null
    while ((match = regex.exec(code)) !== null && slots.length < 10) {
      const text = match[1].trim()
      if (!text || seen.has(text)) continue
      seen.add(text)
      slots.push({
        id: `slot-${slots.length}`,
        label,
        value: text,
        rawMatch: match[0],
      })
    }
  }

  return slots
}

/** Apply a theme preset deterministically across hex & rgba accent tokens (0 AI tokens) */
export function applyThemePreset(code: string, preset: ThemePreset): string {
  const knownHexes = ['#10b981', '#059669', '#34d399', '#6366f1', '#8b5cf6', '#06b6d4', '#3b82f6', '#f59e0b', '#ea580c', '#f43f5e', '#ec4899', '#d946ef']
  const knownRgbs = ['16,185,129', '99,102,241', '6,182,212', '245,158,11', '244,63,94', '139,92,246', '59,130,246']

  let next = code
  for (const hex of knownHexes) {
    next = next.replace(new RegExp(hex, 'gi'), preset.primary)
  }
  for (const rgb of knownRgbs) {
    next = next.replace(new RegExp(rgb.replace(/,/g, '\\s*,\\s*'), 'g'), preset.rgb)
  }
  return next
}

/** Update card/container borderRadius deterministically (0 AI tokens) */
export function applyBorderRadius(code: string, radiusPx: number): string {
  return code
    .replace(/borderRadius:\s*(?:12|14|16|18|20|24|28)\b/g, `borderRadius: ${radiusPx}`)
    .replace(/border-radius:\s*(?:12|14|16|18|20|24|28)px/g, `border-radius: ${radiusPx}px`)
}

export const FONT_PRESETS = [
  { id: 'inter', name: 'Inter', stack: "'Inter', system-ui, sans-serif" },
  { id: 'newsreader', name: 'Newsreader Serif', stack: "'Newsreader', Georgia, serif" },
  { id: 'mono', name: 'IBM Plex Mono', stack: "'IBM Plex Mono', monospace" },
  { id: 'space', name: 'Space Grotesk', stack: "'Space Grotesk', system-ui, sans-serif" },
]

/** Swap primary fontFamily deterministically (0 AI tokens) */
export function applyFontFamily(code: string, fontStack: string): string {
  if (/fontFamily\s*:/.test(code)) {
    return code.replace(/fontFamily:\s*['"][^'"]+['"]/g, `fontFamily: "${fontStack}"`)
  }
  if (/font-family\s*:/.test(code)) {
    return code.replace(/font-family:\s*[^;]+;/g, `font-family: ${fontStack};`)
  }
  return code
}

/** Replace exact text slot safely (0 AI tokens) */
export function replaceTextSlot(code: string, oldText: string, newText: string): string {
  if (!oldText || oldText === newText) return code
  const escaped = oldText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return code.replace(new RegExp(`(>\\s*)${escaped}(\\s*<)`, 'g'), `$1${newText}$2`)
}

export interface DeterministicModifyResult {
  matched: boolean
  code: string
  summary: string
}

/**
 * Fast-Path: handle simple color/radius/text edits deterministically with 0 AI tokens.
 */
export function tryDeterministicModify(prompt: string, currentCode: string): DeterministicModifyResult {
  const lower = prompt.toLowerCase().trim()

  // 1. Color / theme swap (e.g. "make it blue", "change color to purple", "use amber theme")
  const colorKeywords: Record<string, string> = {
    indigo: 'indigo',
    blue: 'cyan',
    cyan: 'cyan',
    sky: 'cyan',
    emerald: 'emerald',
    green: 'emerald',
    amber: 'amber',
    orange: 'amber',
    gold: 'amber',
    rose: 'rose',
    red: 'rose',
    pink: 'rose',
    purple: 'violet',
    violet: 'violet',
  }

  const isSimpleColorRequest =
    /\b(color|theme|palette|accent|make it|change to|switch to)\b/i.test(lower) &&
    lower.split(/\s+/).length <= 10

  if (isSimpleColorRequest) {
    for (const [kw, presetId] of Object.entries(colorKeywords)) {
      if (new RegExp(`\\b${kw}\\b`, 'i').test(lower)) {
        const preset = THEME_PRESETS.find(p => p.id === presetId)
        if (preset) {
          const updated = applyThemePreset(currentCode, preset)
          if (updated !== currentCode) {
            return {
              matched: true,
              code: updated,
              summary: `⚡ 0-Token Edit: Switched accent palette to ${preset.name} (${preset.primary}).`,
            }
          }
        }
      }
    }
  }

  // 2. Simple "replace X with Y" or "change X to Y"
  const replaceMatch = prompt.match(/^(?:replace|change|rename)\s+["']([^"']+)["']\s+(?:with|to)\s+["']([^"']+)["']$/i)
  if (replaceMatch) {
    const [, fromText, toText] = replaceMatch
    const updated = replaceTextSlot(currentCode, fromText, toText)
    if (updated !== currentCode) {
      return {
        matched: true,
        code: updated,
        summary: `⚡ 0-Token Edit: Replaced "${fromText}" with "${toText}".`,
      }
    }
  }

  return { matched: false, code: currentCode, summary: '' }
}

/**
 * Locate likely target line ranges & JSX/section blocks in code for a modification prompt (0 AI tokens).
 * Gives the Modifier agent exact coordinates so it knows where to change initially.
 */
export function locateModificationTargets(prompt: string, code: string): string[] {
  if (!prompt || !code) return []
  const lines = code.split('\n')
  const words = prompt
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(w => w.length >= 3 && !['the', 'and', 'for', 'with', 'that', 'this', 'make', 'change', 'add', 'update', 'edit', 'into', 'from'].includes(w))

  const keywordSynonyms: Record<string, string[]> = {
    logo: ['brand', 'navbar', 'logo', 'svg', 'h1'],
    nav: ['navbar', 'nav', 'sidebar', 'items', 'links'],
    header: ['navbar', 'h1', 'hero', 'header'],
    chart: ['chart', 'graph', 'data', 'series'],
    table: ['table', 'columns', 'rows'],
    form: ['form', 'input', 'select', 'submit', 'onSubmit'],
    modal: ['modal', 'dialog', 'isOpen'],
    button: ['button', 'cta', 'onClick'],
    footer: ['footer', 'copyright'],
    color: ['background', 'linear-gradient', 'color', '#'],
  }

  const searchTerms = new Set<string>(words)
  for (const w of words) {
    if (keywordSynonyms[w]) {
      keywordSynonyms[w].forEach(s => searchTerms.add(s))
    }
  }

  const hits: { line: number; text: string; score: number }[] = []
  lines.forEach((line, idx) => {
    const lower = line.toLowerCase()
    let score = 0
    for (const term of searchTerms) {
      if (lower.includes(term)) score++
    }
    if (score > 0) {
      hits.push({ line: idx + 1, text: line.trim().slice(0, 90), score })
    }
  })

  return hits
    .sort((a, b) => b.score - a.score || a.line - b.line)
    .slice(0, 6)
    .map(h => `Line ${h.line}: ${h.text}`)
}
