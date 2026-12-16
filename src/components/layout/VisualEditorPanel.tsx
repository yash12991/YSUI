'use client'

import React, { useMemo, useState } from 'react'
import { Palette, Sliders, Type, Zap, Check } from 'lucide-react'
import {
  THEME_PRESETS,
  FONT_PRESETS,
  ThemePreset,
  extractTextSlots,
  applyThemePreset,
  applyBorderRadius,
  applyFontFamily,
  replaceTextSlot,
} from '@/lib/visual/deterministicModify'

interface VisualEditorPanelProps {
  code: string
  onApplyCode: (nextCode: string, summary: string) => void
  selectedElement?: { text: string; tag: string } | null
}

export const VisualEditorPanel: React.FC<VisualEditorPanelProps> = ({ code, onApplyCode, selectedElement }) => {
  const slots = useMemo(() => extractTextSlots(code), [code])
  const [drafts, setDrafts] = useState<Record<string, string>>({})
  const [radius, setRadius] = useState<number>(20)
  const [selectedDraft, setSelectedDraft] = useState('')
  const [appliedFlash, setAppliedFlash] = useState<string | null>(null)

  React.useEffect(() => {
    if (selectedElement?.text) {
      setSelectedDraft(selectedElement.text)
    }
  }, [selectedElement])

  const handleFont = (name: string, stack: string) => {
    const next = applyFontFamily(code, stack)
    if (next !== code) {
      onApplyCode(next, `⚡ 0-Token Visual Edit: Switched typography to ${name}`)
      flash(`${name} font`)
    }
  }

  const flash = (label: string) => {
    setAppliedFlash(label)
    setTimeout(() => setAppliedFlash(null), 1500)
  }

  const handleTheme = (preset: ThemePreset) => {
    const next = applyThemePreset(code, preset)
    if (next !== code) {
      onApplyCode(next, `⚡ 0-Token Visual Edit: Applied ${preset.name} palette`)
      flash(`${preset.name} theme`)
    }
  }

  const handleRadius = (val: number) => {
    setRadius(val)
    const next = applyBorderRadius(code, val)
    if (next !== code) {
      onApplyCode(next, `⚡ 0-Token Visual Edit: Set card radius to ${val}px`)
      flash(`Radius ${val}px`)
    }
  }

  const handleApplyText = (oldVal: string, newVal: string) => {
    const trimmed = newVal.trim()
    if (!trimmed || trimmed === oldVal) return
    const next = replaceTextSlot(code, oldVal, trimmed)
    if (next !== code) {
      onApplyCode(next, `⚡ 0-Token Visual Edit: Updated "${oldVal}" → "${trimmed}"`)
      flash('Text updated')
    }
  }

  if (!code) {
    return (
      <div style={{ padding: 32, textAlign: 'center', color: '#64748b', fontSize: '0.85rem' }}>
        Generate a UI first, then use the **Visual Edit** inspector to customize colors, radius, and copy with **0 AI tokens**.
      </div>
    )
  }

  return (
    <div style={{
      height: '100%',
      overflowY: 'auto',
      padding: '20px 22px',
      background: '#09090b',
      color: '#f0f2f5',
      display: 'flex',
      flexDirection: 'column',
      gap: 22,
    }}>
      {/* Visual Control Header */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '12px 14px', borderRadius: 12,
        background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.2)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Zap size={15} style={{ color: '#34d399' }} />
          <div>
            <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#f8fafc' }}>Direct Visual Control</div>
            <div style={{ fontSize: '0.7rem', color: '#94a3b8' }}>Direct edits run locally with 0 AI tokens</div>
          </div>
        </div>
        {appliedFlash && (
          <span style={{
            display: 'inline-flex', alignItems: 'center', gap: 4,
            fontSize: '0.7rem', fontWeight: 700, color: '#34d399',
            background: 'rgba(16,185,129,0.14)', padding: '3px 9px', borderRadius: 9999,
          }}>
            <Check size={11} /> {appliedFlash}
          </span>
        )}
      </div>

      {/* Theme Palette */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.74rem', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 10 }}>
          <Palette size={13} /> Accent Palette (0 Tokens)
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
          {THEME_PRESETS.map(preset => (
            <button
              key={preset.id}
              onClick={() => handleTheme(preset)}
              style={{
                display: 'flex', alignItems: 'center', gap: 8,
                padding: '9px 10px', borderRadius: 10,
                border: '1px solid rgba(255,255,255,0.08)',
                background: 'rgba(255,255,255,0.025)',
                color: '#e2e8f0', fontSize: '0.76rem', fontWeight: 600,
                cursor: 'pointer', fontFamily: 'inherit',
              }}
            >
              <span style={{
                width: 14, height: 14, borderRadius: '50%',
                background: `linear-gradient(135deg, ${preset.primary}, ${preset.secondary})`,
                flexShrink: 0,
              }} />
              {preset.name}
            </button>
          ))}
        </div>
      </div>

      {/* Border Radius */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.74rem', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            <Sliders size={13} /> Surface Radius
          </span>
          <span style={{ fontSize: '0.76rem', fontWeight: 700, color: '#34d399' }}>{radius}px</span>
        </div>
        <input
          type="range"
          min={12}
          max={28}
          step={2}
          value={radius}
          onChange={e => handleRadius(Number(e.target.value))}
          style={{ width: '100%', accentColor: '#10b981', cursor: 'pointer' }}
        />
      </div>

      {/* Selected Canvas Element */}
      {selectedElement?.text && (
        <div style={{
          padding: 12,
          borderRadius: 12,
          background: 'rgba(169,165,243,0.1)',
          border: '1px solid rgba(169,165,243,0.35)',
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
        }}>
          <div style={{ fontSize: '0.7rem', fontWeight: 700, color: '#a9a5f3', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            Selected &lt;{selectedElement.tag.toLowerCase()}&gt; on Canvas
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            <input
              value={selectedDraft}
              onChange={e => setSelectedDraft(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') handleApplyText(selectedElement.text, selectedDraft) }}
              style={{
                flex: 1, height: 34, padding: '0 10px', borderRadius: 8,
                border: '1px solid rgba(169,165,243,0.35)',
                background: 'rgba(16,12,32,0.7)', color: '#f8fafc',
                fontSize: '0.78rem', outline: 'none', fontFamily: 'inherit',
              }}
            />
            <button
              onClick={() => handleApplyText(selectedElement.text, selectedDraft)}
              disabled={!selectedDraft.trim() || selectedDraft.trim() === selectedElement.text}
              style={{
                padding: '0 12px', height: 34, borderRadius: 8, border: 'none',
                background: selectedDraft.trim() && selectedDraft.trim() !== selectedElement.text ? '#a9a5f3' : 'rgba(255,255,255,0.06)',
                color: selectedDraft.trim() && selectedDraft.trim() !== selectedElement.text ? '#100c20' : '#64748b',
                fontSize: '0.72rem', fontWeight: 700, cursor: 'pointer',
              }}
            >
              Update
            </button>
          </div>
        </div>
      )}

      {/* Typography */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.74rem', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 10 }}>
          <Type size={13} /> Font Pairing (0 Tokens)
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8 }}>
          {FONT_PRESETS.map(fp => (
            <button
              key={fp.id}
              onClick={() => handleFont(fp.name, fp.stack)}
              style={{
                padding: '8px 10px', borderRadius: 10,
                border: '1px solid rgba(255,255,255,0.08)',
                background: 'rgba(255,255,255,0.025)',
                color: '#e2e8f0', fontSize: '0.75rem', fontWeight: 600,
                cursor: 'pointer', textAlign: 'left', fontFamily: 'inherit',
              }}
            >
              {fp.name}
            </button>
          ))}
        </div>
      </div>

      {/* Extracted Text Slots */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.74rem', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 10 }}>
          <Type size={13} /> Direct Copy Editor ({slots.length})
        </div>
        {slots.length === 0 ? (
          <div style={{ fontSize: '0.76rem', color: '#64748b' }}>No static text slots detected in this component.</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {slots.map(slot => {
              const val = drafts[slot.id] ?? slot.value
              const dirty = val.trim() !== '' && val.trim() !== slot.value
              return (
                <div key={slot.id} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <label style={{ fontSize: '0.68rem', color: '#64748b', fontWeight: 600 }}>{slot.label}</label>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <input
                      value={val}
                      onChange={e => setDrafts(prev => ({ ...prev, [slot.id]: e.target.value }))}
                      onKeyDown={e => { if (e.key === 'Enter') handleApplyText(slot.value, val) }}
                      style={{
                        flex: 1, height: 34, padding: '0 10px', borderRadius: 8,
                        border: '1px solid rgba(255,255,255,0.08)',
                        background: 'rgba(255,255,255,0.03)', color: '#f8fafc',
                        fontSize: '0.78rem', outline: 'none', fontFamily: 'inherit',
                      }}
                    />
                    <button
                      onClick={() => handleApplyText(slot.value, val)}
                      disabled={!dirty}
                      style={{
                        padding: '0 12px', height: 34, borderRadius: 8, border: 'none',
                        background: dirty ? 'linear-gradient(135deg, #10b981, #059669)' : 'rgba(255,255,255,0.04)',
                        color: dirty ? 'white' : '#475569',
                        fontSize: '0.72rem', fontWeight: 700, cursor: dirty ? 'pointer' : 'not-allowed',
                      }}
                    >
                      Apply
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
