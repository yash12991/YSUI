'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowRight, Sliders, Code2, Sparkles, Layers } from 'lucide-react'
import { safeGetUser, StoredUser } from '@/lib/storage'

const SHOWCASE = [
  {
    num: '01 / 04',
    title: 'Cliffside\nStudio',
    tag: 'REACT TSX · 0-TOKEN EDIT',
    metric: '1.2s',
    metricLabel: 'Average first render',
    desc: 'Structured React components with adaptive palettes, glass surfaces, and instant sandboxed live preview.',
  },
  {
    num: '02 / 04',
    title: 'Telemetry\nConsole',
    tag: 'DASHBOARD · INTERACTIVE',
    metric: '17',
    metricLabel: 'Built-in UI primitives',
    desc: 'KPI grids, charts, sortable tables, and slide-over modals wired together from a single natural-language brief.',
  },
  {
    num: '03 / 04',
    title: 'Standalone\nHTML App',
    tag: 'FULL APP · OFFLINE READY',
    metric: '100%',
    metricLabel: 'Self-contained export',
    desc: 'Zero-dependency interactive web apps with local persistence, exported as clean HTML or a full Next.js project ZIP.',
  },
  {
    num: '04 / 04',
    title: 'Community\nRemixes',
    tag: 'SHARED · PROMPT SYNTHESIS',
    metric: '0 tok',
    metricLabel: 'Visual palette & copy edits',
    desc: 'Preview community builds in an isolated sandbox, inspect syntax-highlighted code, or generate a reusable AI prompt.',
  },
]

const STAGES = [
  {
    badge: '01',
    label: 'Stage / Intent',
    title: ['It starts in plain', 'language, not boilerplate.'],
    desc: 'Describe the product, mood, and interactions. The planner selects the layout and adaptive color system before a single line of JSX is written.',
    bullets: ['Intent & layout planning', 'Adaptive domain palette', 'Zero-config setup'],
    previewTitle: 'Intent → Blueprint',
    previewSub: 'Structured layout & component graph',
  },
  {
    badge: '02',
    label: 'Stage / Build',
    title: ['Clean TSX & HTML,', 'rendered in a true sandbox.'],
    desc: 'Every generated interface compiles in-browser inside an isolated opaque-origin sandbox with instant error boundaries and version snapshots.',
    bullets: ['Isolated iframe sandbox', 'Auto-saved version history', 'Instant rollback'],
    previewTitle: 'Live Sandboxed Preview',
    previewSub: 'React 18 + local runtime',
  },
  {
    badge: '03',
    label: 'Stage / Control',
    title: ['Refine visually,', 'without burning tokens.'],
    desc: 'Switch to Visual Edit to swap accent palettes, tune surface radius, and rewrite headings or button labels deterministically with zero AI tokens.',
    bullets: ['0-token palette & radius', 'Direct copy editor', 'Targeted line-hint AI edits'],
    previewTitle: 'LTNC Visual Control',
    previewSub: '0 AI tokens consumed',
  },
  {
    badge: '04',
    label: 'Stage / Handover',
    title: ['Done means', 'ready to ship.'],
    desc: 'Inspect syntax-highlighted source, download a complete Next.js ZIP bundle, or publish directly to the community gallery.',
    bullets: ['One-click ZIP export', 'Community prompt generator', 'Production Postgres sync'],
    previewTitle: 'Export & Community',
    previewSub: 'Full ownership of your code',
  },
]

export default function LandingPage() {
  const router = useRouter()
  const [mounted, setMounted] = useState(false)
  const [user, setUser] = useState<StoredUser | null>(null)
  const [activeStage, setActiveStage] = useState(0)
  const [blueprintMode, setBlueprintMode] = useState<'sketch' | 'finished'>('finished')

  useEffect(() => {
    setMounted(true)
    const u = safeGetUser()
    if (u) setUser(u)
  }, [])

  const currentStage = STAGES[activeStage]

  return (
    <div style={{
      minHeight: '100vh',
      background: '#15120F',
      color: '#F2EEE8',
      fontFamily: "'Inter Tight', system-ui, -apple-system, sans-serif",
      overflowX: 'hidden',
    }}>
      {/* FLOATING PILL NAV */}
      <nav style={{
        position: 'fixed',
        top: 18,
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 50,
        display: 'flex',
        alignItems: 'center',
        gap: 4,
        background: 'rgba(30, 25, 21, 0.94)',
        border: '1px solid rgba(242, 238, 232, 0.14)',
        borderRadius: 999,
        padding: '5px 5px 5px 16px',
        color: '#F2EEE8',
        fontSize: '12.5px',
        whiteSpace: 'nowrap',
        backdropFilter: 'blur(14px)',
        boxShadow: '0 12px 36px rgba(0,0,0,0.28)',
      }}>
        <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, marginRight: 12, fontWeight: 700, letterSpacing: '-0.02em' }}>
          <svg width="24" height="14" viewBox="0 0 26 14" fill="none" aria-hidden="true">
            <path d="M1 9c3-5 5-5 8 0s5 5 8 0 5-5 8 0" stroke="#C07A58" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
          <span>SimplyUI</span>
        </Link>
        <a href="#process" style={{ padding: '7px 12px', opacity: 0.82, fontWeight: 500 }}>Process</a>
        <a href="#proof" style={{ padding: '7px 12px', opacity: 0.82, fontWeight: 500 }}>Architecture</a>
        <a href="#gallery" style={{ padding: '7px 12px', opacity: 0.82, fontWeight: 500 }}>Showcase</a>
        <Link href="/community" style={{ padding: '7px 12px', opacity: 0.82, fontWeight: 500 }}>Community</Link>
        <button
          onClick={() => router.push(user ? '/dashboard' : '/signup')}
          style={{
            marginLeft: 6,
            background: '#F2EEE8',
            color: '#2A211B',
            border: 'none',
            borderRadius: 999,
            padding: '7px 15px',
            fontWeight: 600,
            fontSize: '12.5px',
            cursor: 'pointer',
          }}
        >
          {user ? 'Open Studio' : 'Get started'}
        </button>
      </nav>

      {/* HERO (WARM SAND) */}
      <section style={{
        background: 'radial-gradient(ellipse 70% 60% at 80% 35%, rgba(192,122,88,0.16), transparent 65%), #EDE3D8',
        color: '#2A211B',
        minHeight: '94vh',
        padding: '130px clamp(24px, 6.5vw, 100px) 84px',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
        alignItems: 'center',
        gap: '48px',
      }}>
        <div style={{
          maxWidth: 560,
          opacity: mounted ? 1 : 0,
          transform: mounted ? 'none' : 'translateY(14px)',
          transition: 'opacity 0.6s cubic-bezier(.2,.8,.2,1), transform 0.6s cubic-bezier(.2,.8,.2,1)',
        }}>
          <div style={{
            fontSize: 11,
            letterSpacing: '0.28em',
            textTransform: 'uppercase',
            color: '#C07A58',
            fontWeight: 600,
            marginBottom: 22,
          }}>
            AI-Powered Architectural UI Studio
          </div>

          <h1 style={{
            fontSize: 'clamp(42px, 5.2vw, 72px)',
            fontWeight: 300,
            lineHeight: 1.06,
            letterSpacing: '-0.03em',
            marginBottom: 28,
          }}>
            <span style={{ display: 'block', color: '#8B7F74' }}>Sketched in words,</span>
            <span style={{ display: 'block', color: '#2A211B', fontWeight: 500 }}>and built to ship —</span>
          </h1>

          <p style={{
            fontSize: '15.5px',
            lineHeight: 1.65,
            color: '#6F645B',
            maxWidth: 410,
            marginBottom: 36,
          }}>
            Describe an interface in plain English. SimplyUI plans the layout, renders it in an isolated sandbox, and lets you refine colors and copy with zero AI tokens.
          </p>

          <div style={{ display: 'flex', alignItems: 'center', gap: 22, flexWrap: 'wrap' }}>
            <button
              onClick={() => router.push(user ? '/dashboard' : '/signup')}
              style={{
                background: '#2A211B',
                color: '#EDE3D8',
                border: 'none',
                borderRadius: 999,
                padding: '13px 26px',
                fontSize: '14px',
                fontWeight: 500,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                cursor: 'pointer',
                boxShadow: '0 10px 28px rgba(42,33,27,0.18)',
              }}
            >
              {user ? 'Open workspace' : 'Start building'} <ArrowRight size={15} />
            </button>
            <Link href="/community" style={{
              fontSize: '14px',
              color: '#6F645B',
              fontWeight: 500,
              borderBottom: '1px solid rgba(42,33,27,0.28)',
              paddingBottom: 3,
            }}>
              See community work
            </Link>
          </div>
        </div>

        {/* Interactive Blueprint -> Finished Villa UI Card */}
        <div style={{
          background: blueprintMode === 'finished' ? '#15120F' : '#F4EDE4',
          color: blueprintMode === 'finished' ? '#F2EEE8' : '#2A211B',
          border: blueprintMode === 'finished' ? '1px solid rgba(42,33,27,0.25)' : '1px dashed rgba(42,33,27,0.28)',
          borderRadius: 18,
          padding: 24,
          boxShadow: '0 30px 70px rgba(42,33,27,0.16)',
          transition: 'all 0.45s cubic-bezier(.2,.8,.2,1)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
            <span style={{ fontSize: 11, letterSpacing: '0.24em', textTransform: 'uppercase', opacity: 0.65 }}>
              {blueprintMode === 'finished' ? '02 / Rendered Surface' : '01 / Pencil Wireframe'}
            </span>
            <div style={{
              display: 'inline-flex',
              background: blueprintMode === 'finished' ? 'rgba(242,238,232,0.08)' : 'rgba(42,33,27,0.08)',
              borderRadius: 999,
              padding: 3,
              gap: 3,
            }}>
              {(['sketch', 'finished'] as const).map(mode => (
                <button
                  key={mode}
                  onClick={() => setBlueprintMode(mode)}
                  style={{
                    border: 'none',
                    borderRadius: 999,
                    padding: '5px 12px',
                    fontSize: 11,
                    fontWeight: 600,
                    cursor: 'pointer',
                    background: blueprintMode === mode ? '#C07A58' : 'transparent',
                    color: blueprintMode === mode ? '#15120F' : 'inherit',
                    transition: 'all 0.2s',
                  }}
                >
                  {mode === 'sketch' ? 'Sketch' : 'Finished'}
                </button>
              ))}
            </div>
          </div>

          {/* Mini Architectural Preview */}
          <div style={{
            borderRadius: 12,
            padding: 20,
            background: blueprintMode === 'finished' ? 'rgba(242,238,232,0.03)' : 'transparent',
            border: blueprintMode === 'finished' ? '1px solid rgba(242,238,232,0.10)' : '1px dashed rgba(42,33,27,0.22)',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
              <span style={{ fontSize: 12, fontWeight: 600, letterSpacing: '-0.01em' }}>Saltline / Cliff House</span>
              <span style={{
                fontSize: 10,
                padding: '3px 8px',
                borderRadius: 4,
                background: blueprintMode === 'finished' ? '#C07A58' : 'rgba(42,33,27,0.12)',
                color: blueprintMode === 'finished' ? '#15120F' : '#2A211B',
                fontWeight: 700,
                letterSpacing: '0.12em',
              }}>
                {blueprintMode === 'finished' ? 'LIVE' : 'DRAFT'}
              </span>
            </div>
            <div style={{
              fontSize: 24,
              fontWeight: 500,
              letterSpacing: '-0.025em',
              lineHeight: 1.15,
              marginBottom: 14,
            }}>
              Warm stone, glass, and{' '}
              <span style={{ color: '#C07A58' }}>zero-token</span> control.
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, marginTop: 18 }}>
              {[
                { k: 'Palette', v: 'Terracotta' },
                { k: 'Tokens', v: '0 used' },
                { k: 'Export', v: 'Next.js' },
              ].map((cell, i) => (
                <div key={i} style={{
                  padding: '10px 12px',
                  borderRadius: 8,
                  border: blueprintMode === 'finished' ? '1px solid rgba(242,238,232,0.10)' : '1px dashed rgba(42,33,27,0.22)',
                }}>
                  <div style={{ fontSize: 10, opacity: 0.55, textTransform: 'uppercase', letterSpacing: '0.16em' }}>{cell.k}</div>
                  <div style={{ fontSize: 13, fontWeight: 600, marginTop: 4 }}>{cell.v}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* PROOF SECTION (DARK #15120F) */}
      <section id="proof" style={{ padding: '130px clamp(24px, 6.5vw, 100px) 48px', background: '#15120F' }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-end',
          flexWrap: 'wrap',
          gap: 32,
        }}>
          <h2 style={{
            fontSize: 'clamp(36px, 4.4vw, 64px)',
            fontWeight: 400,
            lineHeight: 1.05,
            letterSpacing: '-0.03em',
          }}>
            <span style={{ display: 'block' }}>Designed in seconds,</span>
            <span style={{ display: 'block', color: 'rgba(242,238,232,0.55)' }}>
              and shipping <span style={{ color: '#C07A58' }}>today.</span>
            </span>
          </h2>
          <p style={{
            maxWidth: 360,
            fontSize: 14,
            lineHeight: 1.65,
            color: 'rgba(242,238,232,0.6)',
          }}>
            A studio built for speed without sacrificing craft — AI generates the structural foundation, and you control every detail visually.
          </p>
        </div>

        {/* 4-Column Hairline Stats */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          marginTop: 64,
          border: '1px solid rgba(242,238,232,0.14)',
          borderRadius: 12,
          overflow: 'hidden',
        }}>
          {[
            { val: '0-Token', lbl: 'Visual & copy edits' },
            { val: '17+', lbl: 'UI primitives included' },
            { val: '2 Modes', lbl: 'React TSX & HTML apps' },
            { val: '100%', lbl: 'Exportable Next.js ZIP' },
          ].map((st, idx) => (
            <div key={idx} style={{
              padding: '26px 28px',
              borderLeft: idx > 0 ? '1px solid rgba(242,238,232,0.14)' : 'none',
            }}>
              <div style={{ fontSize: 30, fontWeight: 500, letterSpacing: '-0.02em', fontVariantNumeric: 'tabular-nums' }}>
                {st.val}
              </div>
              <div style={{
                marginTop: 8,
                fontSize: 10.5,
                letterSpacing: '0.24em',
                textTransform: 'uppercase',
                color: 'rgba(242,238,232,0.5)',
              }}>
                {st.lbl}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SHOWCASE GALLERY */}
      <section id="gallery" style={{ padding: '96px clamp(24px, 6.5vw, 100px)', background: '#15120F' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 42, flexWrap: 'wrap', gap: 16 }}>
          <div style={{ fontSize: 11, letterSpacing: '0.32em', textTransform: 'uppercase', color: 'rgba(242,238,232,0.62)' }}>
            Selected Capabilities · 04
          </div>
          <Link href="/community" style={{
            fontSize: 11,
            letterSpacing: '0.24em',
            textTransform: 'uppercase',
            color: '#C07A58',
            borderBottom: '1px solid rgba(192,122,88,0.45)',
            paddingBottom: 4,
          }}>
            Explore Community →
          </Link>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
          gap: 20,
        }}>
          {SHOWCASE.map((item, idx) => (
            <div key={idx} style={{
              background: '#1D1916',
              border: '1px solid rgba(242,238,232,0.10)',
              borderRadius: 14,
              padding: 28,
              display: 'flex',
              flexDirection: 'column',
            }}>
              <div style={{ fontSize: 11, letterSpacing: '0.32em', textTransform: 'uppercase', color: 'rgba(242,238,232,0.58)' }}>
                {item.num}
              </div>
              <h3 style={{
                fontSize: 34,
                fontWeight: 500,
                lineHeight: 1.0,
                letterSpacing: '-0.02em',
                textTransform: 'uppercase',
                margin: '16px 0 22px',
                whiteSpace: 'pre-line',
              }}>
                {item.title}
              </h3>
              <hr style={{ border: 'none', borderTop: '1px solid rgba(242,238,232,0.16)', marginBottom: 16 }} />
              <div style={{ fontSize: 10.5, letterSpacing: '0.24em', textTransform: 'uppercase', color: 'rgba(242,238,232,0.5)' }}>
                {item.metricLabel}
              </div>
              <div style={{ fontSize: 30, fontWeight: 400, color: '#C07A58', margin: '6px 0 14px', fontVariantNumeric: 'tabular-nums' }}>
                {item.metric}
              </div>
              <p style={{ fontSize: 14, lineHeight: 1.6, color: 'rgba(242,238,232,0.66)', marginBottom: 24, flex: 1 }}>
                {item.desc}
              </p>
              <Link href={user ? '/dashboard' : '/signup'} style={{
                alignSelf: 'flex-start',
                fontSize: 11,
                letterSpacing: '0.24em',
                textTransform: 'uppercase',
                color: 'rgba(242,238,232,0.85)',
                borderBottom: '1px solid rgba(242,238,232,0.38)',
                paddingBottom: 4,
              }}>
                Try in studio →
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* 4-STAGE PROCESS */}
      <section id="process" style={{
        background: '#15120F',
        borderTop: '1px solid rgba(242,238,232,0.10)',
        padding: '110px clamp(24px, 6.5vw, 100px)',
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-end',
          flexWrap: 'wrap',
          gap: 32,
          marginBottom: 64,
        }}>
          <h2 style={{ fontSize: 'clamp(34px, 4.2vw, 60px)', fontWeight: 400, lineHeight: 1.06, letterSpacing: '-0.03em' }}>
            <span style={{ display: 'block' }}>A prompt becomes a product,</span>
            <span style={{ display: 'block', color: 'rgba(242,238,232,0.55)' }}>
              one deliberate <span style={{ color: '#C07A58' }}>stage at a time.</span>
            </span>
          </h2>
          <p style={{ maxWidth: 340, fontSize: 14, lineHeight: 1.65, color: 'rgba(242,238,232,0.6)' }}>
            Select any stage to inspect how SimplyUI separates AI generation from deterministic visual control.
          </p>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: 40,
          alignItems: 'start',
        }}>
          {/* Left stages */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {STAGES.map((st, idx) => {
              const active = idx === activeStage
              return (
                <button
                  key={st.badge}
                  onClick={() => setActiveStage(idx)}
                  style={{
                    textAlign: 'left',
                    padding: '24px 26px',
                    borderRadius: 14,
                    border: active ? '1px solid rgba(192,122,88,0.45)' : '1px solid rgba(242,238,232,0.08)',
                    background: active ? 'rgba(192,122,88,0.06)' : 'rgba(242,238,232,0.02)',
                    color: '#F2EEE8',
                    cursor: 'pointer',
                    transition: 'all 0.25s',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
                    <span style={{
                      background: '#C07A58',
                      color: '#15120F',
                      fontWeight: 700,
                      fontSize: 11,
                      padding: '3px 7px',
                      borderRadius: 3,
                    }}>
                      {st.badge}
                    </span>
                    <span style={{ fontSize: 11, letterSpacing: '0.26em', textTransform: 'uppercase', color: 'rgba(242,238,232,0.6)' }}>
                      {st.label}
                    </span>
                  </div>
                  <h3 style={{ fontSize: 28, fontWeight: 500, lineHeight: 1.1, letterSpacing: '-0.02em', marginBottom: 12 }}>
                    {st.title[0]}<br />{st.title[1]}
                  </h3>
                  <p style={{ fontSize: 14, lineHeight: 1.6, color: 'rgba(242,238,232,0.66)', marginBottom: 14 }}>
                    {st.desc}
                  </p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {st.bullets.map((b, bi) => (
                      <div key={bi} style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                        fontSize: 10.5,
                        letterSpacing: '0.22em',
                        textTransform: 'uppercase',
                        color: 'rgba(242,238,232,0.75)',
                      }}>
                        <span style={{ width: 22, height: 1, background: '#C07A58', display: 'inline-block' }} />
                        {b}
                      </div>
                    ))}
                  </div>
                </button>
              )
            })}
          </div>

          {/* Right sticky stage card */}
          <div style={{
            position: 'sticky',
            top: 96,
            background: '#1D1916',
            border: '1px solid rgba(242,238,232,0.12)',
            borderRadius: 16,
            padding: 32,
            minHeight: 360,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{
                background: 'rgba(21,18,15,0.85)',
                border: '1px solid rgba(242,238,232,0.14)',
                borderRadius: 8,
                padding: '8px 14px',
                fontSize: 10.5,
                letterSpacing: '0.22em',
                textTransform: 'uppercase',
              }}>
                {currentStage.label}
              </span>
              <span style={{ color: '#C07A58' }}>
                {activeStage === 0 && <Sparkles size={20} />}
                {activeStage === 1 && <Layers size={20} />}
                {activeStage === 2 && <Sliders size={20} />}
                {activeStage === 3 && <Code2 size={20} />}
              </span>
            </div>

            <div style={{ margin: '36px 0' }}>
              <div style={{ fontSize: 11, letterSpacing: '0.24em', textTransform: 'uppercase', color: '#C07A58', marginBottom: 10 }}>
                Stage {currentStage.badge} / 04
              </div>
              <div style={{ fontSize: 32, fontWeight: 500, letterSpacing: '-0.025em', lineHeight: 1.12, marginBottom: 10 }}>
                {currentStage.previewTitle}
              </div>
              <div style={{ fontSize: 14, color: 'rgba(242,238,232,0.65)' }}>
                {currentStage.previewSub}
              </div>
            </div>

            <div style={{ display: 'flex', gap: 6 }}>
              {STAGES.map((_, i) => (
                <div key={i} style={{
                  flex: 1,
                  height: 3,
                  borderRadius: 999,
                  background: i <= activeStage ? '#C07A58' : 'rgba(242,238,232,0.12)',
                  transition: 'background 0.25s',
                }} />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* WARM SAND STRIP */}
      <div style={{ height: 14, background: '#EDE3D8' }} />

      {/* CLOSING BAND */}
      <section style={{
        background: 'radial-gradient(ellipse 65% 70% at 75% 40%, rgba(192,122,88,0.18), transparent 65%), #1D1A1A',
        padding: '110px clamp(24px, 6.5vw, 100px) 84px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-end',
        flexWrap: 'wrap',
        gap: 32,
      }}>
        <div>
          <h2 style={{
            fontSize: 'clamp(38px, 6vw, 86px)',
            fontWeight: 500,
            lineHeight: 0.98,
            letterSpacing: '-0.03em',
            textTransform: 'uppercase',
            marginBottom: 28,
          }}>
            SimplyUI<br />Built to stay
          </h2>
          <button
            onClick={() => router.push(user ? '/dashboard' : '/signup')}
            style={{
              background: '#F2EEE8',
              color: '#2A211B',
              border: 'none',
              borderRadius: 999,
              padding: '13px 26px',
              fontSize: 14,
              fontWeight: 600,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              cursor: 'pointer',
            }}
          >
            {user ? 'Go to Studio' : 'Create free account'} <ArrowRight size={15} />
          </button>
        </div>

        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: 40, fontWeight: 500, color: '#C07A58', fontVariantNumeric: 'tabular-nums' }}>0-Token</div>
          <div style={{ fontSize: 10.5, letterSpacing: '0.26em', textTransform: 'uppercase', opacity: 0.7 }}>
            Visual Control Studio
          </div>
          <div style={{ marginTop: 20, fontSize: 12, color: 'rgba(242,238,232,0.45)' }}>
            © 2026 SimplyUI
          </div>
        </div>
      </section>
    </div>
  )
}
