'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Sparkles, Heart, MessageCircle, ArrowLeft, Search, ArrowUpRight, Layers, Code2, Monitor } from 'lucide-react'
import { Logo } from '@/components/ui/Logo'

interface CommunityItem {
  id: string
  title: string
  description: string | null
  userName: string | null
  layout: string
  componentList: string[]
  tags: string[]
  likes: number
  forks: number
  commentCount: number
  createdAt: string
}

export default function CommunityPage() {
  const [items, setItems] = useState<CommunityItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [filterType, setFilterType] = useState<'all' | 'tsx' | 'html'>('all')
  const [mounted, setMounted] = useState(false)

  useEffect(() => { setMounted(true) }, [])

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch('/api/community')
        const data = await res.json()
        if (data.success) setItems(data.data)
        else setError(data.error || 'Failed to load')
      } catch (e) {
        setError('Failed to load community gallery')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const filtered = items.filter(item => {
    const matchesSearch =
      !search ||
      item.title.toLowerCase().includes(search.toLowerCase()) ||
      (item.description || '').toLowerCase().includes(search.toLowerCase()) ||
      item.tags.some(t => t.toLowerCase().includes(search.toLowerCase()))
    const matchesType =
      filterType === 'all' ||
      item.tags.some(t => t.toLowerCase() === filterType) ||
      (filterType === 'html' && item.layout === 'full-width') ||
      (filterType === 'tsx' && item.layout !== 'full-width')
    return matchesSearch && matchesType
  })

  const cleanDesc = (text: string | null, item: CommunityItem) => {
    if (!text) {
      return item.tags.includes('html') || item.layout === 'full-width'
        ? 'Standalone interactive HTML web application'
        : 'Interactive React & TypeScript UI component'
    }
    return text.replace(/`+/g, '').replace(/#+\s*/g, '').trim()
  }

  const getInitials = (name: string | null) => {
    if (!name) return 'A'
    return name.trim().slice(0, 2).toUpperCase()
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: 'radial-gradient(ellipse 80% 45% at 50% -10%, rgba(192,122,88,0.12), transparent 65%), #15120F',
      fontFamily: "'Inter Tight', system-ui, sans-serif",
      color: '#f0f2f5',
    }}>
      <div style={{
        maxWidth: '1220px',
        margin: '0 auto',
        padding: '28px 24px 64px',
        opacity: mounted ? 1 : 0,
        transition: 'opacity 0.5s',
      }}>
        {/* Top Bar */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '28px', flexWrap: 'wrap', gap: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <Link href="/" style={{ textDecoration: 'none' }}>
              <Logo size="md" />
            </Link>
            <span style={{ width: 1, height: 20, background: 'rgba(255,255,255,0.08)' }} />
            <Link href="/dashboard" style={{
              display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#8b96a5',
              textDecoration: 'none', fontSize: '0.8rem', fontWeight: 600,
              padding: '6px 12px', border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: '9999px', background: 'rgba(255,255,255,0.02)', transition: 'all 0.2s',
            }}>
              <ArrowLeft size={13} /> Workspace
            </Link>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <div style={{ position: 'relative', width: '260px' }}>
              <Search size={14} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#6b7280', pointerEvents: 'none' }} />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search UIs, tags..."
                style={{
                  width: '100%', height: '38px', padding: '0 14px 0 36px',
                  border: '1px solid rgba(255,255,255,0.08)', borderRadius: '10px',
                  background: 'rgba(255,255,255,0.03)', color: '#f0f2f5',
                  fontSize: '0.82rem', fontWeight: 500, outline: 'none',
                  fontFamily: "'Inter Tight', system-ui, sans-serif", boxSizing: 'border-box',
                }}
                onFocus={(e) => { e.target.style.borderColor = 'rgba(192,122,88,0.4)'; e.target.style.boxShadow = '0 0 0 3px rgba(192,122,88,0.08)' }}
                onBlur={(e) => { e.target.style.borderColor = 'rgba(255,255,255,0.08)'; e.target.style.boxShadow = 'none' }}
              />
            </div>
            <Link href="/dashboard" style={{
              display: 'inline-flex', alignItems: 'center', gap: '6px',
              padding: '0 16px', height: '38px', borderRadius: '10px',
              background: 'linear-gradient(135deg, #C07A58 0%, #A46243 100%)',
              color: 'white', textDecoration: 'none', fontSize: '0.8rem', fontWeight: 700,
              boxShadow: '0 0 20px rgba(192,122,88,0.2)',
            }}>
              <Sparkles size={14} /> Create UI
            </Link>
          </div>
        </div>

        {/* Hero / Filter Strip */}
        <div style={{
          display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between',
          flexWrap: 'wrap', gap: '16px', marginBottom: '24px',
          paddingBottom: '20px', borderBottom: '1px solid rgba(255,255,255,0.06)',
        }}>
          <div>
            <h1 style={{
              fontSize: '1.75rem', fontWeight: 800, letterSpacing: '-0.03em', margin: '0 0 6px',
              background: 'linear-gradient(135deg, #f0f2f5 30%, #E5A98A 100%)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
            }}>
              Community Gallery
            </h1>
            <p style={{ color: '#8b96a5', fontSize: '0.86rem', margin: 0 }}>
              Explore, preview, and inspect UIs built by the SimplyUI community
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'rgba(255,255,255,0.03)', padding: '4px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.06)' }}>
            {(['all', 'tsx', 'html'] as const).map((t) => {
              const active = filterType === t
              return (
                <button
                  key={t}
                  onClick={() => setFilterType(t)}
                  style={{
                    padding: '6px 14px', borderRadius: '7px', border: 'none', cursor: 'pointer',
                    fontSize: '0.76rem', fontWeight: 600, fontFamily: 'inherit',
                    background: active ? 'rgba(192,122,88,0.16)' : 'transparent',
                    color: active ? '#D68D6A' : '#8b96a5',
                    transition: 'all 0.15s',
                  }}
                >
                  {t === 'all' ? `All (${items.length})` : t === 'tsx' ? 'React / TSX' : 'HTML Apps'}
                </button>
              )
            })}
          </div>
        </div>

        {loading ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '16px' }}>
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} style={{
                height: '200px', borderRadius: '16px',
                background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)',
                animation: 'pulse 2s ease-in-out infinite',
              }} />
            ))}
          </div>
        ) : error ? (
          <div style={{
            textAlign: 'center', padding: '60px 20px', color: '#6b7280',
          }}>
            <div style={{ fontSize: '3rem', marginBottom: '16px' }}>😕</div>
            <p style={{ fontSize: '0.9rem' }}>{error}</p>
          </div>
        ) : filtered.length === 0 ? (
          <div style={{
            textAlign: 'center', padding: '60px 20px', color: '#6b7280',
          }}>
            <div style={{ fontSize: '3rem', marginBottom: '16px' }}>🏗️</div>
            <p style={{ fontSize: '0.9rem' }}>{search ? 'No results found' : 'No components shared yet — be the first!'}</p>
            {!search && (
              <Link href="/" style={{
                display: 'inline-flex', alignItems: 'center', gap: '8px', marginTop: '12px',
                padding: '10px 20px', borderRadius: '12px',
                background: 'linear-gradient(135deg, #C07A58 0%, #A46243 100%)',
                color: 'white', textDecoration: 'none', fontSize: '0.85rem', fontWeight: 700,
                boxShadow: '0 0 20px rgba(192,122,88,0.2)',
              }}>
                <Sparkles size={16} /> Build & Share
              </Link>
            )}
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '20px' }}>
            {filtered.map(item => {
              const isHtml = item.tags.includes('html') || item.layout === 'full-width'
              return (
              <Link
                key={item.id}
                href={`/community/${item.id}`}
                style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}
              >
                <div style={{
                  borderRadius: '18px',
                  border: '1px solid rgba(255,255,255,0.07)',
                  background: 'rgba(255,255,255,0.02)',
                  transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
                  cursor: 'pointer',
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  overflow: 'hidden',
                }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = 'rgba(192,122,88,0.35)'
                    e.currentTarget.style.background = 'rgba(192,122,88,0.04)'
                    e.currentTarget.style.transform = 'translateY(-3px)'
                    e.currentTarget.style.boxShadow = '0 16px 40px rgba(0,0,0,0.45)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = 'rgba(255,255,255,0.07)'
                    e.currentTarget.style.background = 'rgba(255,255,255,0.02)'
                    e.currentTarget.style.transform = 'none'
                    e.currentTarget.style.boxShadow = 'none'
                  }}
                >
                  {/* Visual Mini-Canvas Preview Header */}
                  <div style={{
                    height: '116px',
                    padding: '12px 14px',
                    background: isHtml
                      ? 'radial-gradient(circle at 80% 20%, rgba(59,130,246,0.14), transparent 55%), linear-gradient(180deg, rgba(255,255,255,0.03), rgba(0,0,0,0.2))'
                      : 'radial-gradient(circle at 80% 20%, rgba(192,122,88,0.16), transparent 55%), linear-gradient(180deg, rgba(255,255,255,0.03), rgba(0,0,0,0.2))',
                    borderBottom: '1px solid rgba(255,255,255,0.06)',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                        <span style={{ width: 7, height: 7, borderRadius: '50%', background: 'rgba(255,255,255,0.16)' }} />
                        <span style={{ width: 7, height: 7, borderRadius: '50%', background: 'rgba(255,255,255,0.12)' }} />
                        <span style={{ width: 7, height: 7, borderRadius: '50%', background: 'rgba(255,255,255,0.08)' }} />
                      </div>
                      <span style={{
                        display: 'inline-flex', alignItems: 'center', gap: '4px',
                        fontSize: '0.62rem', fontWeight: 700, letterSpacing: '0.05em',
                        padding: '3px 8px', borderRadius: '9999px',
                        background: isHtml ? 'rgba(59,130,246,0.14)' : 'rgba(192,122,88,0.14)',
                        color: isHtml ? '#93c5fd' : '#D68D6A',
                        border: isHtml ? '1px solid rgba(59,130,246,0.22)' : '1px solid rgba(192,122,88,0.22)',
                      }}>
                        {isHtml ? <Monitor size={10} /> : <Code2 size={10} />}
                        {isHtml ? 'HTML APP' : 'REACT TSX'}
                      </span>
                    </div>

                    {/* Stylized UI skeleton / component pills */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap', overflow: 'hidden', maxHeight: '46px' }}>
                      {item.componentList.length > 0 ? (
                        <>
                          {item.componentList.slice(0, 4).map((comp, idx) => (
                            <span key={idx} style={{
                              fontSize: '0.64rem', fontWeight: 600, color: '#cbd5e1',
                              background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.07)',
                              padding: '3px 8px', borderRadius: '6px',
                            }}>
                              {comp}
                            </span>
                          ))}
                          {item.componentList.length > 4 && (
                            <span style={{ fontSize: '0.64rem', fontWeight: 600, color: '#64748b' }}>
                              +{item.componentList.length - 4} more
                            </span>
                          )}
                        </>
                      ) : (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', width: '100%' }}>
                          <div style={{ flex: 1, height: '28px', borderRadius: '7px', background: 'rgba(255,255,255,0.035)', border: '1px solid rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', padding: '0 10px', gap: '6px' }}>
                            <Layers size={12} style={{ color: isHtml ? '#60a5fa' : '#D68D6A' }} />
                            <span style={{ fontSize: '0.68rem', color: '#94a3b8', fontWeight: 500 }}>Interactive Live Preview</span>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Card Body */}
                  <div style={{ padding: '18px 20px 20px', display: 'flex', flexDirection: 'column', flex: 1 }}>
                    <h3 style={{
                      fontSize: '0.98rem', fontWeight: 700, margin: '0 0 8px',
                      letterSpacing: '-0.02em', lineHeight: 1.35, color: '#f8fafc',
                      display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden',
                    }}>
                      {item.title}
                    </h3>

                    <p style={{
                      color: '#8b96a5', fontSize: '0.78rem', lineHeight: 1.55,
                      margin: '0 0 auto', minHeight: '36px',
                      display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden',
                    }}>
                      {cleanDesc(item.description, item)}
                    </p>

                    <div style={{
                      display: 'flex', alignItems: 'center', gap: '14px',
                      marginTop: '16px', paddingTop: '14px',
                      borderTop: '1px solid rgba(255,255,255,0.06)',
                      fontSize: '0.74rem', color: '#64748b',
                    }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#cbd5e1', fontWeight: 600 }}>
                        <span style={{
                          width: 20, height: 20, borderRadius: '50%',
                          background: 'linear-gradient(135deg, #C07A58, #A46243)',
                          color: 'white', fontSize: '0.58rem', fontWeight: 800,
                          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                        }}>
                          {getInitials(item.userName)}
                        </span>
                        {item.userName || 'Anonymous'}
                      </span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Heart size={13} /> {item.likes}
                      </span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <MessageCircle size={13} /> {item.commentCount}
                      </span>
                      <span style={{ marginLeft: 'auto', display: 'inline-flex', alignItems: 'center', gap: '3px', color: '#D68D6A', fontWeight: 600 }}>
                        Open <ArrowUpRight size={13} />
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
              )
            })}
          </div>
        )}
      </div>
      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 0.5; }
          50% { opacity: 0.8; }
        }
      `}</style>
    </div>
  )
}
