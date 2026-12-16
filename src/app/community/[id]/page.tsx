'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { Sparkles, Heart, ArrowLeft, MessageCircle, Code2, Copy, Check, Clock, User, Eye, ChevronDown, Loader2, Wand2, GitFork } from 'lucide-react'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism'
import LivePreview from '@/components/preview/LivePreview'
import { safeGetUser } from '@/lib/storage'

interface ComponentDetail {
  id: string
  title: string
  description: string | null
  code: string
  userName: string | null
  layout: string
  componentList: string[]
  tags: string[]
  likes: number
  comments: { id: string; userName: string | null; content: string; createdAt: string }[]
  createdAt: string
}

export default function CommunityDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [component, setComponent] = useState<ComponentDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)
  const [liked, setLiked] = useState(false)
  const [showCode, setShowCode] = useState(false)
  const [showComponents, setShowComponents] = useState(false)
  const [generatedPrompt, setGeneratedPrompt] = useState<string | null>(null)
  const [promptLoading, setPromptLoading] = useState(false)
  const [remixing, setRemixing] = useState(false)
  const [promptCopied, setPromptCopied] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => { setMounted(true) }, [])

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(`/api/community/${params.id}`)
        const data = await res.json()
        if (data.success) setComponent(data.data)
        else setError(data.error || 'Not found')
      } catch {
        setError('Failed to load component')
      } finally {
        setLoading(false)
      }
    }
    if (params.id) load()
  }, [params.id])

  const handleLike = async () => {
    if (!component || liked) return
    try {
      await fetch(`/api/community/${component.id}`, { method: 'POST' })
      setComponent({ ...component, likes: component.likes + 1 })
      setLiked(true)
    } catch {}
  }

  const handleCopy = async () => {
    if (!component) return
    try {
      await navigator.clipboard.writeText(component.code)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {}
  }

  const handleGeneratePrompt = async () => {
    if (!component || promptLoading) return
    setPromptLoading(true)
    try {
      const res = await fetch(`/api/community/${component.id}/prompt`, { method: 'POST' })
      const data = await res.json()
      if (data.success && data.prompt) {
        setGeneratedPrompt(data.prompt)
      }
    } catch {} finally {
      setPromptLoading(false)
    }
  }

  const handleCopyPrompt = async () => {
    if (!generatedPrompt) return
    try {
      await navigator.clipboard.writeText(generatedPrompt)
      setPromptCopied(true)
      setTimeout(() => setPromptCopied(false), 2000)
    } catch {}
  }

  const handleRemix = async () => {
    if (!component || remixing) return
    const user = safeGetUser()
    if (!user) {
      router.push('/login')
      return
    }
    setRemixing(true)
    try {
      const createRes = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-user-id': user.id },
        body: JSON.stringify({
          name: `${component.title.slice(0, 40)} (Remix)`,
          description: `Remixed from community component ${component.id}`,
        }),
      })
      const proj = await createRes.json()
      if (!createRes.ok || !proj.id) throw new Error(proj.error || 'Failed to create remix')

      const isHtml = component.code.trim().startsWith('<')
      await fetch(`/api/projects/${proj.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', 'x-user-id': user.id },
        body: JSON.stringify({
          versionNumber: 1,
          frontendCode: component.code,
          backendSpec: {
            outputMode: isHtml ? 'html' : 'tsx',
            prompt: `Remix of "${component.title}"`,
            plan: { layout: component.layout || 'single-column', components: [], reasoning: `Remixed from community "${component.title}"` },
            explanation: { explanation: `Remixed "${component.title}" into your workspace.`, componentChoices: [], layoutReason: 'Community remix' },
          },
        }),
      })
      router.push(`/workspace/${proj.id}`)
    } catch {
      alert('Failed to remix component')
    } finally {
      setRemixing(false)
    }
  }

  const cleanDescription = (text: string | null) => {
    if (!text) return null
    const stripped = text
      .replace(/```[\s\S]*?```/g, '')
      .replace(/`[^`]*`/g, '')
      .replace(/#+\s*/g, '')
      .trim()
    return stripped || null
  }

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', background: '#100c20', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ width: 24, height: 24, border: '2px solid rgba(255,255,255,0.1)', borderTopColor: '#a9a5f3', borderRadius: '50%', animation: 'spin 0.6s linear infinite' }} />
      </div>
    )
  }

  if (error || !component) {
    return (
      <div style={{ minHeight: '100vh', background: '#100c20', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#6b7280', fontFamily: "'Inter', system-ui, sans-serif" }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '3rem', marginBottom: '12px' }}>🔍</div>
          <p>{error || 'Component not found'}</p>
          <Link href="/community" style={{ color: '#a9a5f3', textDecoration: 'none', fontSize: '0.85rem' }}>Back to gallery</Link>
        </div>
      </div>
    )
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: '#100c20',
      fontFamily: "'Inter', system-ui, sans-serif",
      color: '#f0f2f5',
    }}>
      <div style={{
        maxWidth: '960px',
        margin: '0 auto',
        padding: '32px 24px',
        opacity: mounted ? 1 : 0,
        transition: 'opacity 0.4s',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '28px' }}>
          <Link href="/community" style={{
            display: 'flex', alignItems: 'center', gap: '6px', color: '#4a5568',
            textDecoration: 'none', fontSize: '0.82rem', fontWeight: 600,
            padding: '8px 14px', border: '1px solid rgba(255,255,255,0.06)',
            borderRadius: '10px', transition: 'all 0.2s',
          }}
            onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.12)'; e.currentTarget.style.color = '#f0f2f5' }}
            onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.06)'; e.currentTarget.style.color = '#4a5568' }}
          >
            <ArrowLeft size={14} /> Gallery
          </Link>
          <Link href="/" style={{
            display: 'flex', alignItems: 'center', gap: '6px', color: '#4a5568',
            textDecoration: 'none', fontSize: '0.82rem', fontWeight: 600,
            padding: '8px 14px', border: '1px solid rgba(255,255,255,0.06)',
            borderRadius: '10px', transition: 'all 0.2s',
          }}
            onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.12)'; e.currentTarget.style.color = '#f0f2f5' }}
            onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.06)'; e.currentTarget.style.color = '#4a5568' }}
          >
            <Sparkles size={14} /> Studio
          </Link>
        </div>

        <div style={{
          background: 'rgba(255,255,255,0.025)',
          border: '1px solid rgba(255,255,255,0.06)',
          borderRadius: '20px',
          padding: '32px',
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', flexWrap: 'wrap' }}>
                {component.tags.map((tag, i) => (
                  <span key={i} style={{
                    fontSize: '0.6rem', fontWeight: 700, letterSpacing: '0.06em',
                    padding: '3px 10px', borderRadius: '6px',
                    background: 'rgba(169,165,243,0.08)', color: '#c4c1ff',
                    textTransform: 'uppercase',
                  }}>{tag}</span>
                ))}
                <span style={{
                  fontSize: '0.6rem', fontWeight: 700, letterSpacing: '0.06em',
                  padding: '3px 10px', borderRadius: '6px',
                  background: 'rgba(59,130,246,0.08)', color: '#93c5fd',
                  textTransform: 'uppercase',
                }}>{component.layout}</span>
              </div>
              <h1 style={{
                fontSize: '1.6rem', fontWeight: 800, letterSpacing: '-0.03em',
                margin: 0,
                background: 'linear-gradient(135deg, #f0f2f5 0%, #a9a5f3 60%)',
                WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}>{component.title}</h1>
              {cleanDescription(component.description) && (
                <p style={{
                  color: '#8b96a5', fontSize: '0.88rem', lineHeight: 1.6, margin: '8px 0 0', maxWidth: '560px',
                  display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden',
                }}>
                  {cleanDescription(component.description)}
                </p>
              )}
            </div>

            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button onClick={handleLike} style={{
                display: 'flex', alignItems: 'center', gap: '6px',
                padding: '8px 14px', border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: '10px', background: liked ? 'rgba(239,68,68,0.1)' : 'rgba(255,255,255,0.02)',
                color: liked ? '#fca5a5' : '#94a3b8', cursor: 'pointer',
                fontSize: '0.8rem', fontWeight: 600, fontFamily: "'Inter', system-ui, sans-serif",
                transition: 'all 0.2s',
              }}>
                <Heart size={14} fill={liked ? '#fca5a5' : 'none'} /> {component.likes}
              </button>
              <button onClick={handleRemix} disabled={remixing} style={{
                display: 'flex', alignItems: 'center', gap: '6px',
                padding: '8px 14px', border: 'none',
                borderRadius: '10px', background: '#f8ec9e',
                color: '#141123', cursor: remixing ? 'wait' : 'pointer',
                fontSize: '0.8rem', fontWeight: 700, fontFamily: "'Inter', system-ui, sans-serif",
                transition: 'all 0.2s',
              }}>
                {remixing ? <Loader2 size={14} style={{ animation: 'spin 0.8s linear infinite' }} /> : <GitFork size={14} />}
                {remixing ? 'Remixing...' : 'Remix in Studio'}
              </button>
              <button onClick={handleGeneratePrompt} disabled={promptLoading} style={{
                display: 'flex', alignItems: 'center', gap: '6px',
                padding: '8px 14px', border: '1px solid rgba(99,102,241,0.3)',
                borderRadius: '10px', background: 'rgba(99,102,241,0.1)',
                color: '#a5b4fc', cursor: promptLoading ? 'wait' : 'pointer',
                fontSize: '0.8rem', fontWeight: 600, fontFamily: "'Inter', system-ui, sans-serif",
                transition: 'all 0.2s',
              }}>
                {promptLoading ? <Loader2 size={14} style={{ animation: 'spin 0.8s linear infinite' }} /> : <Wand2 size={14} />}
                {promptLoading ? 'Generating...' : 'Generate Prompt'}
              </button>
              <button onClick={() => setShowCode((v) => !v)} style={{
                display: 'flex', alignItems: 'center', gap: '6px',
                padding: '8px 14px', border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: '10px', background: showCode ? 'rgba(169,165,243,0.12)' : 'rgba(255,255,255,0.02)',
                color: showCode ? '#c4c1ff' : '#94a3b8', cursor: 'pointer',
                fontSize: '0.8rem', fontWeight: 600, fontFamily: "'Inter', system-ui, sans-serif",
                transition: 'all 0.2s',
              }}>
                <Code2 size={14} /> {showCode ? 'Hide Code' : 'Show Code'}
              </button>
              <button onClick={handleCopy} style={{
                display: 'flex', alignItems: 'center', gap: '6px',
                padding: '8px 14px', border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: '10px', background: copied ? 'rgba(169,165,243,0.1)' : 'rgba(255,255,255,0.02)',
                color: copied ? '#c4c1ff' : '#94a3b8', cursor: 'pointer',
                fontSize: '0.8rem', fontWeight: 600, fontFamily: "'Inter', system-ui, sans-serif",
                transition: 'all 0.2s',
              }}>
                {copied ? <><Check size={14} /> Copied</> : <><Copy size={14} /> Copy Code</>}
              </button>
            </div>
          </div>

          <div style={{
            display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '20px',
            fontSize: '0.76rem', color: '#64748b', flexWrap: 'wrap', position: 'relative',
          }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <User size={13} /> {component.userName || 'Anonymous'}
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Clock size={13} /> {new Date(component.createdAt).toLocaleDateString()}
            </span>
            {component.componentList.length > 0 && (
              <div style={{ position: 'relative' }}>
                <button
                  onClick={() => setShowComponents((v) => !v)}
                  style={{
                    display: 'inline-flex', alignItems: 'center', gap: '5px',
                    padding: '4px 10px', borderRadius: '8px',
                    border: '1px solid rgba(255,255,255,0.08)',
                    background: 'rgba(255,255,255,0.03)', color: '#cbd5e1',
                    fontSize: '0.74rem', fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit',
                  }}
                >
                  <Code2 size={12} /> Components ({component.componentList.length})
                  <ChevronDown size={12} style={{ transform: showComponents ? 'rotate(180deg)' : 'none', transition: 'transform 0.15s' }} />
                </button>
                {showComponents && (
                  <div style={{
                    position: 'absolute', top: 'calc(100% + 6px)', left: 0, zIndex: 30,
                    minWidth: '240px', maxWidth: '320px', padding: '10px',
                    borderRadius: '12px', background: '#111318',
                    border: '1px solid rgba(255,255,255,0.1)',
                    boxShadow: '0 16px 40px rgba(0,0,0,0.5)',
                    display: 'flex', flexWrap: 'wrap', gap: '6px',
                  }}>
                    {component.componentList.map((name, idx) => (
                      <span key={idx} style={{
                        fontSize: '0.7rem', fontWeight: 600, color: '#cbd5e1',
                        background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.07)',
                        padding: '3px 8px', borderRadius: '6px',
                      }}>
                        {name}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {generatedPrompt && (
            <div style={{
              marginBottom: '20px',
              padding: '16px 18px',
              borderRadius: '14px',
              background: 'rgba(99,102,241,0.07)',
              border: '1px solid rgba(99,102,241,0.22)',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px', gap: '10px' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.76rem', fontWeight: 700, color: '#a5b4fc', letterSpacing: '0.02em' }}>
                  <Wand2 size={13} /> Reusable AI Prompt
                </span>
                <button onClick={handleCopyPrompt} style={{
                  display: 'inline-flex', alignItems: 'center', gap: '5px',
                  padding: '4px 10px', borderRadius: '7px',
                  border: '1px solid rgba(99,102,241,0.3)', background: 'rgba(99,102,241,0.12)',
                  color: '#c7d2fe', fontSize: '0.72rem', fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit',
                }}>
                  {promptCopied ? <><Check size={12} /> Copied Prompt</> : <><Copy size={12} /> Copy Prompt</>}
                </button>
              </div>
              <p style={{ margin: 0, fontSize: '0.84rem', lineHeight: 1.6, color: '#e2e8f0' }}>
                {generatedPrompt}
              </p>
            </div>
          )}

          {/* Live Preview */}
          <div style={{
            background: '#100c20',
            border: '1px solid rgba(255,255,255,0.06)',
            borderRadius: '14px',
            overflow: 'hidden',
            height: '540px',
            display: 'flex',
            flexDirection: 'column',
            marginBottom: showCode ? '20px' : '0',
          }}>
            <div style={{
              display: 'flex', alignItems: 'center', gap: '8px',
              padding: '10px 16px',
              borderBottom: '1px solid rgba(255,255,255,0.05)',
              background: 'rgba(255,255,255,0.02)',
              flexShrink: 0,
            }}>
              <Eye size={14} style={{ color: '#a9a5f3' }} />
              <span style={{ fontSize: '0.78rem', fontWeight: 600, color: '#f0f2f5' }}>Live Preview</span>
              <span style={{ marginLeft: 'auto', fontSize: '0.68rem', color: '#6b7280' }}>
                {component.code.trim().startsWith('<') ? 'HTML App' : 'React / TSX'}
              </span>
            </div>
            <div style={{ flex: 1, minHeight: 0, position: 'relative' }}>
              <LivePreview
                code={component.code}
                outputMode={component.code.trim().startsWith('<') ? 'html' : 'tsx'}
                title={component.title}
              />
            </div>
          </div>

          {showCode && (
          <div style={{
            position: 'relative',
            background: '#0a0c10',
            border: '1px solid rgba(255,255,255,0.05)',
            borderRadius: '14px',
            overflow: 'hidden',
          }}>
            <div style={{
              display: 'flex', alignItems: 'center', gap: '8px',
              padding: '10px 16px',
              borderBottom: '1px solid rgba(255,255,255,0.05)',
              background: 'rgba(255,255,255,0.02)',
            }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#475569' }} />
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#475569' }} />
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#475569' }} />
              <span style={{ marginLeft: 'auto', fontSize: '0.68rem', color: '#64748b', fontFamily: "'JetBrains Mono', monospace" }}>
                {component.code.trim().startsWith('<') ? 'index.html' : 'GeneratedUI.tsx'}
              </span>
            </div>
            <div style={{ maxHeight: '520px', overflow: 'auto' }}>
              <SyntaxHighlighter
                language={component.code.trim().startsWith('<') ? 'html' : 'tsx'}
                style={vscDarkPlus}
                showLineNumbers
                customStyle={{
                  margin: 0,
                  padding: '18px 16px',
                  background: '#0a0c10',
                  fontSize: '0.78rem',
                  lineHeight: 1.6,
                }}
              >
                {component.code}
              </SyntaxHighlighter>
            </div>
          </div>
          )}

          {component.comments.length > 0 && (
            <div style={{ marginTop: '32px' }}>
              <h3 style={{ fontSize: '0.9rem', fontWeight: 700, margin: '0 0 16px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <MessageCircle size={14} /> Comments ({component.comments.length})
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {component.comments.map((comment) => (
                  <div key={comment.id} style={{
                    padding: '14px', borderRadius: '12px',
                    background: 'rgba(255,255,255,0.02)',
                    border: '1px solid rgba(255,255,255,0.04)',
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
                      <span style={{ fontWeight: 600, fontSize: '0.78rem', color: '#f0f2f5' }}>
                        {comment.userName || 'Anonymous'}
                      </span>
                      <span style={{ color: '#4a5568', fontSize: '0.68rem' }}>
                        {new Date(comment.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <p style={{ color: '#a0aab4', fontSize: '0.82rem', lineHeight: 1.55, margin: 0 }}>
                      {comment.content}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  )
}
