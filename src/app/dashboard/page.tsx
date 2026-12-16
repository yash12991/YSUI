'use client'

import { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  Plus, Trash2, Download, LogOut, ArrowUpRight,
  Clock, Loader2, Search, Sparkles, Layers, FolderGit2, X
} from 'lucide-react'
import { Logo } from '@/components/ui/Logo'
import { safeGetUser, safeClearUser } from '@/lib/storage'

type SavedProject = {
  id: string
  name: string
  description?: string | null
  updatedAt: string
  techStack?: string
  versions?: { versionNumber: number; createdAt: string }[]
}

type AuthUser = { id: string; email: string; name?: string | null }

export default function DashboardPage() {
  const router = useRouter()
  const [user, setUser] = useState<AuthUser | null>(null)
  const [projects, setProjects] = useState<SavedProject[]>([])
  const [loading, setLoading] = useState(true)
  const [showNewProject, setShowNewProject] = useState(false)
  const [newName, setNewName] = useState('')
  const [newDesc, setNewDesc] = useState('')
  const [creating, setCreating] = useState(false)
  const [quickPrompt, setQuickPrompt] = useState('')
  const [quickMode, setQuickMode] = useState<'tsx' | 'html'>('tsx')
  const [quickLaunching, setQuickLaunching] = useState(false)
  const [search, setSearch] = useState('')
  const [sortBy, setSortBy] = useState<'recent' | 'name'>('recent')
  const [mounted, setMounted] = useState(false)

  useEffect(() => { setMounted(true) }, [])

  useEffect(() => {
    const u = safeGetUser()
    if (!u) {
      router.push('/login')
      return
    }
    setUser(u)
    fetchProjects(u.id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function fetchProjects(userId: string) {
    try {
      const res = await fetch(`/api/projects`, {
        headers: { 'x-user-id': userId },
      })
      if (res.ok) {
        const data = await res.json()
        setProjects(data)
      }
    } catch (e) {
      console.warn('Failed to load projects:', e)
    } finally {
      setLoading(false)
    }
  }

  async function createProject() {
    if (!user || !newName.trim()) return
    setCreating(true)
    try {
      const res = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-user-id': user.id },
        body: JSON.stringify({
          name: newName.trim(),
          description: newDesc.trim() || undefined,
        }),
      })
      const project = await res.json()
      if (res.ok) {
        router.push(`/workspace/${project.id}`)
      } else {
        alert(project.error || 'Failed to create project')
      }
    } catch {
      alert('Failed to create project')
    } finally {
      setCreating(false)
    }
  }

  async function launchFromPrompt(e?: React.FormEvent) {
    if (e) e.preventDefault()
    if (!user || !quickPrompt.trim() || quickLaunching) return
    setQuickLaunching(true)
    const promptText = quickPrompt.trim()
    const autoName = promptText.split(/\s+/).slice(0, 4).join(' ').replace(/[^a-zA-Z0-9\s-]/g, '') || 'Untitled UI'
    try {
      const res = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-user-id': user.id },
        body: JSON.stringify({ name: autoName, description: promptText.slice(0, 140) }),
      })
      const project = await res.json()
      if (res.ok && project.id) {
        router.push(`/workspace/${project.id}?prompt=${encodeURIComponent(promptText)}&mode=${quickMode}`)
      } else {
        alert(project.error || 'Failed to create project')
      }
    } catch {
      alert('Failed to launch project')
    } finally {
      setQuickLaunching(false)
    }
  }

  const handleDelete = useCallback(async (projectId: string, e: React.MouseEvent) => {
    e.stopPropagation()
    if (!user || !confirm('Delete this project permanently?')) return
    try {
      await fetch(`/api/projects/${projectId}`, {
        method: 'DELETE',
        headers: { 'x-user-id': user.id },
      })
      setProjects(p => p.filter(pr => pr.id !== projectId))
    } catch {
      alert('Failed to delete project')
    }
  }, [user])

  function handleLogout() {
    safeClearUser()
    router.push('/')
  }

  const totalVersions = projects.reduce((acc, p) => acc + (p.versions?.[0]?.versionNumber || 0), 0)

  const filteredProjects = projects
    .filter(p =>
      !search ||
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      (p.description || '').toLowerCase().includes(search.toLowerCase())
    )
    .sort((a, b) => {
      if (sortBy === 'name') return a.name.localeCompare(b.name)
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    })

  const openQuickStart = (title: string, desc: string) => {
    setNewName(title)
    setNewDesc(desc)
    setShowNewProject(true)
  }

  const getInitials = (name?: string | null, email?: string) => {
    const src = (name || email || 'U').trim()
    return src.slice(0, 2).toUpperCase()
  }

  return (
    <div style={{
      minHeight: '100vh',
      position: 'relative',
      background: '#060b1e',
      fontFamily: "'Inter', system-ui, sans-serif",
      color: '#ffffff',
      overflowX: 'hidden',
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=Newsreader:opsz,wght@6..72,500&display=swap');
        @keyframes bloomDash { 0%, 100% { opacity: 0.35; } 50% { opacity: 0.9; } }
      `}</style>

      {/* Blue-Hour Rainy Window Atmospheric Backdrop */}
      <div aria-hidden="true" style={{ position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none', overflow: 'hidden' }}>
        <img
          src="https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/7a7598ba-a6f8-42b4-ac39-98279dac4192.jpg"
          alt=""
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.48 }}
        />
        <video
          src="https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/d41b8c1d-f175-43b3-af22-7081133aa8de.mp4"
          autoPlay
          muted
          loop
          playsInline
          style={{ position: 'absolute', top: 0, left: '-5.556%', width: '111.111%', height: '100%', objectFit: 'cover', opacity: 0.42 }}
        />
        <div style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(180deg, rgba(6,11,30,0.68) 0%, rgba(6,11,30,0.82) 55%, rgba(6,11,30,0.94) 100%)',
        }} />
        <div style={{
          position: 'absolute', left: '15%', top: '12%', width: 420, height: 300, borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(134,162,255,0.22), transparent 70%)',
          filter: 'blur(60px)', mixBlendMode: 'screen', animation: 'bloomDash 5.2s ease-in-out infinite',
        }} />
        <div style={{
          position: 'absolute', right: '12%', top: '24%', width: 380, height: 280, borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(160,131,255,0.20), transparent 70%)',
          filter: 'blur(60px)', mixBlendMode: 'screen', animation: 'bloomDash 5.2s ease-in-out infinite -2.4s',
        }} />
      </div>

      {/* NAV */}
      <nav style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '12px 28px', borderBottom: '1px solid rgba(132,146,255,0.24)',
        backdropFilter: 'blur(18px)', WebkitBackdropFilter: 'blur(18px)',
        position: 'sticky', top: 0, zIndex: 50,
        background: 'rgba(8,21,62,0.72)',
      }}>
        <Link href="/" style={{ display: 'flex', alignItems: 'center', textDecoration: 'none' }}>
          <Logo size="md" />
        </Link>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Link href="/community" style={{
            padding: '7px 14px', borderRadius: 9999, fontSize: '0.78rem', fontWeight: 500,
            fontFamily: "'IBM Plex Mono', monospace",
            color: '#b9c4ea', textDecoration: 'none',
            border: '1px solid rgba(132,146,255,0.3)', background: 'rgba(8,21,62,0.55)',
          }}>Community</Link>
          {user && (
            <>
              <div style={{
                display: 'inline-flex', alignItems: 'center', gap: 8,
                padding: '4px 12px 4px 5px', borderRadius: 9999,
                background: 'rgba(8,21,62,0.65)', border: '1px solid rgba(132,146,255,0.3)',
              }}>
                <span style={{
                  width: 24, height: 24, borderRadius: '50%',
                  background: 'linear-gradient(135deg, #5560FF, #A083FF)',
                  color: 'white', fontSize: '0.64rem', fontWeight: 700,
                  display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  {getInitials(user.name, user.email)}
                </span>
                <span style={{ fontSize: '0.78rem', color: '#dfe3fb', fontWeight: 500 }}>
                  {user.name || user.email.split('@')[0]}
                </span>
              </div>
              <button onClick={handleLogout} style={{
                padding: '7px 12px', borderRadius: 9999, fontSize: '0.76rem', fontWeight: 500,
                fontFamily: "'IBM Plex Mono', monospace",
                border: '1px solid rgba(132,146,255,0.24)',
                background: 'transparent', color: '#b9c4ea', cursor: 'pointer',
                display: 'flex', alignItems: 'center', gap: 5,
              }}>
                <LogOut size={12} /> Logout
              </button>
            </>
          )}
        </div>
      </nav>

      <main style={{ position: 'relative', zIndex: 1, maxWidth: 1180, margin: '0 auto', padding: '40px 24px 72px' }}>
        {/* HEADER */}
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end',
          marginBottom: 28, flexWrap: 'wrap', gap: 16,
          opacity: mounted ? 1 : 0, transform: mounted ? 'translateY(0)' : 'translateY(16px)',
          transition: 'all 0.5s cubic-bezier(0.2,0.8,0.2,1)',
        }}>
          <div>
            <div style={{
              fontFamily: "'IBM Plex Mono', monospace",
              fontSize: '0.72rem', letterSpacing: '0.08em', textTransform: 'uppercase',
              color: '#b9c4ea', marginBottom: 8,
            }}>
              STUDIO WORKSPACE · BLUE HOUR EDITION
            </div>
            <h1 style={{
              fontFamily: "'Newsreader', Georgia, serif",
              fontSize: 'clamp(2.2rem, 4vw, 3.2rem)', fontWeight: 500, letterSpacing: '0.01em', lineHeight: 1.05,
              margin: '0 0 8px', color: '#ffffff',
              textShadow: '0 10px 30px rgba(6,14,42,0.65)',
            }}>
              {user?.name ? `Welcome back, ${user.name.split(' ')[0]}` : 'Your Studio'}
            </h1>
            <p style={{ color: '#dfe3fb', fontSize: '0.94rem', margin: 0 }}>
              Build, visually refine, and ship React &amp; HTML interfaces from one calm workspace.
            </p>
          </div>
          <button onClick={() => setShowNewProject(true)} style={{
            padding: '11px 22px', borderRadius: 9999, fontSize: '0.84rem', fontWeight: 600,
            border: 'none', background: '#eef1ff',
            color: '#08153e', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8,
            boxShadow: '0 10px 28px rgba(85,96,255,0.28)',
          }}>
            <Plus size={16} /> New Project
          </button>
        </div>

        {/* PROMPT-FIRST GENERATOR BAR (MURMUR GLASS CARD) */}
        <form onSubmit={launchFromPrompt} style={{
          marginBottom: 26,
          padding: 18,
          borderRadius: 16,
          background: 'rgba(8, 21, 62, 0.84)',
          backdropFilter: 'blur(18px)',
          WebkitBackdropFilter: 'blur(18px)',
          border: '1px solid rgba(132, 146, 255, 0.38)',
          boxShadow: '0 24px 60px rgba(3, 8, 26, 0.55)',
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
        }}>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
            <input
              value={quickPrompt}
              onChange={e => setQuickPrompt(e.target.value)}
              placeholder="Describe a UI to build right now (e.g. 'Luxury coastal penthouse landing page with frosted glass nav')..."
              style={{
                flex: '1 1 320px',
                height: 44,
                padding: '0 14px',
                borderRadius: 10,
                border: '1px solid rgba(132, 146, 255, 0.32)',
                background: 'rgba(6, 14, 42, 0.72)',
                color: '#ffffff',
                fontSize: '0.86rem',
                outline: 'none',
              }}
            />
            <div style={{ display: 'inline-flex', background: 'rgba(6, 14, 42, 0.75)', borderRadius: 10, padding: 3, border: '1px solid rgba(132,146,255,0.26)' }}>
              {(['tsx', 'html'] as const).map(m => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setQuickMode(m)}
                  style={{
                    padding: '7px 12px',
                    borderRadius: 7,
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: '0.74rem',
                    fontWeight: 600,
                    fontFamily: "'IBM Plex Mono', monospace",
                    background: quickMode === m ? 'linear-gradient(135deg, #5560FF, #A083FF)' : 'transparent',
                    color: quickMode === m ? '#ffffff' : '#b9c4ea',
                  }}
                >
                  {m === 'tsx' ? 'React TSX' : 'HTML App'}
                </button>
              ))}
            </div>
            <button
              type="submit"
              disabled={quickLaunching || !quickPrompt.trim()}
              style={{
                height: 44,
                padding: '0 20px',
                borderRadius: 9999,
                border: 'none',
                background: quickPrompt.trim() ? '#eef1ff' : 'rgba(255,255,255,0.08)',
                color: quickPrompt.trim() ? '#08153e' : '#7583bd',
                fontSize: '0.82rem',
                fontWeight: 700,
                cursor: quickPrompt.trim() ? 'pointer' : 'not-allowed',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
              }}
            >
              {quickLaunching ? <><Loader2 size={14} /> Launching...</> : <><Sparkles size={14} /> Generate Now</>}
            </button>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span style={{ fontSize: '0.7rem', color: '#7583bd', fontFamily: "'IBM Plex Mono', monospace" }}>TRY:</span>
            {[
              'Midnight indigo SaaS pricing & analytics dashboard',
              'Interactive Pomodoro & task timer app',
              'Editorial architecture studio portfolio',
            ].map((chip, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setQuickPrompt(chip)}
                style={{
                  padding: '4px 10px',
                  borderRadius: 9999,
                  border: '1px solid rgba(132,146,255,0.28)',
                  background: 'rgba(132,146,255,0.08)',
                  color: '#dfe3fb',
                  fontSize: '0.72rem',
                  cursor: 'pointer',
                }}
              >
                {chip}
              </button>
            ))}
          </div>
        </form>

        {/* STATS STRIP */}
        <div style={{
          display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: 14, marginBottom: 28,
        }}>
          {[
            { label: 'TOTAL PROJECTS', value: projects.length, icon: <FolderGit2 size={16} style={{ color: '#86A2FF' }} /> },
            { label: 'SAVED VERSIONS', value: totalVersions, icon: <Layers size={16} style={{ color: '#A083FF' }} /> },
            { label: 'LATEST UPDATE', value: projects[0] ? new Date(projects[0].updatedAt).toLocaleDateString() : '—', icon: <Clock size={16} style={{ color: '#b9c4ea' }} /> },
          ].map((stat, idx) => (
            <div key={idx} style={{
              padding: '16px 18px', borderRadius: 14,
              background: 'rgba(8, 21, 62, 0.78)',
              backdropFilter: 'blur(16px)',
              border: '1px solid rgba(132, 146, 255, 0.28)',
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            }}>
              <div>
                <div style={{ fontSize: '0.68rem', color: '#7583bd', fontFamily: "'IBM Plex Mono', monospace", letterSpacing: '0.05em', marginBottom: 4 }}>{stat.label}</div>
                <div style={{ fontSize: '1.35rem', fontWeight: 600, letterSpacing: '-0.02em', color: '#ffffff' }}>{stat.value}</div>
              </div>
              <div style={{
                width: 36, height: 36, borderRadius: 10,
                background: 'rgba(132,146,255,0.12)', border: '1px solid rgba(132,146,255,0.25)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                {stat.icon}
              </div>
            </div>
          ))}
        </div>

        {/* QUICK-START TEMPLATES */}
        <div style={{ marginBottom: 28 }}>
          <div style={{ fontSize: '0.7rem', fontFamily: "'IBM Plex Mono', monospace", letterSpacing: '0.08em', textTransform: 'uppercase', color: '#b9c4ea', marginBottom: 10 }}>
            QUICK START TEMPLATES
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10 }}>
            {[
              { title: 'SaaS Analytics', desc: 'KPI cards, revenue chart, and live user table', emoji: '📊', accent: 'rgba(85,96,255,0.2)' },
              { title: 'AI Product Landing', desc: 'Hero gradient, feature grid, and pricing tiers', emoji: '✨', accent: 'rgba(134,162,255,0.2)' },
              { title: 'Interactive App', desc: 'Full-page interactive HTML tool with local state', emoji: '⚡', accent: 'rgba(160,131,255,0.2)' },
              { title: 'Booking & Checkout', desc: 'Reservation flow with modal confirmation', emoji: '🎟️', accent: 'rgba(132,146,255,0.2)' },
            ].map((tpl, idx) => (
              <button
                key={idx}
                onClick={() => openQuickStart(tpl.title, tpl.desc)}
                style={{
                  textAlign: 'left', padding: '12px 14px', borderRadius: 12,
                  border: '1px solid rgba(132,146,255,0.26)', background: 'rgba(8,21,62,0.72)',
                  backdropFilter: 'blur(14px)',
                  cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 12,
                  transition: 'all 0.2s', fontFamily: 'inherit',
                }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(134,162,255,0.55)'; e.currentTarget.style.background = 'rgba(12,30,84,0.85)' }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(132,146,255,0.26)'; e.currentTarget.style.background = 'rgba(8,21,62,0.72)' }}
              >
                <span style={{
                  width: 34, height: 34, borderRadius: 9, background: tpl.accent,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1rem', flexShrink: 0,
                }}>
                  {tpl.emoji}
                </span>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: '0.82rem', fontWeight: 600, color: '#ffffff', marginBottom: 2 }}>{tpl.title}</div>
                  <div style={{ fontSize: '0.72rem', color: '#b9c4ea', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{tpl.desc}</div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* SEARCH & SORT BAR */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          gap: 12, marginBottom: 20, flexWrap: 'wrap',
        }}>
          <div style={{ position: 'relative', flex: '1 1 260px', maxWidth: 360 }}>
            <Search size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#7583bd', pointerEvents: 'none' }} />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search your projects..."
              style={{
                width: '100%', height: 38, padding: '0 14px 0 36px',
                border: '1px solid rgba(132,146,255,0.3)', borderRadius: 10,
                background: 'rgba(8,21,62,0.78)', color: '#ffffff',
                fontSize: '0.82rem', outline: 'none', boxSizing: 'border-box',
              }}
            />
          </div>
          <select
            value={sortBy}
            onChange={e => setSortBy(e.target.value as 'recent' | 'name')}
            style={{
              height: 38, padding: '0 12px', borderRadius: 10,
              border: '1px solid rgba(132,146,255,0.3)',
              background: 'rgba(8,21,62,0.78)', color: '#dfe3fb',
              fontSize: '0.78rem', fontFamily: "'IBM Plex Mono', monospace", cursor: 'pointer', outline: 'none',
            }}
          >
            <option value="recent" style={{ background: '#08153e' }}>Recently Updated</option>
            <option value="name" style={{ background: '#08153e' }}>Name (A–Z)</option>
          </select>
        </div>

        {/* NEW PROJECT MODAL */}
        {showNewProject && (
          <div style={{
            position: 'fixed', inset: 0, zIndex: 100,
            background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(8px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16,
          }} onClick={() => !creating && setShowNewProject(false)}>
            <div style={{
              width: 'min(460px, 100%)', padding: 26, borderRadius: 20,
              border: '1px solid rgba(255,255,255,0.1)',
              background: '#0c0e12', boxShadow: '0 32px 80px rgba(0,0,0,0.6)',
            }} onClick={e => e.stopPropagation()}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
                <h3 style={{ fontSize: '1.05rem', fontWeight: 700, margin: 0 }}>Create New Project</h3>
                <button onClick={() => setShowNewProject(false)} style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', padding: 4 }}>
                  <X size={16} />
                </button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <input
                  value={newName}
                  onChange={e => setNewName(e.target.value)}
                  placeholder="Project name (e.g., Rocket Landing)"
                  autoFocus
                  style={{
                    width: '100%', height: 44, padding: '0 14px',
                    border: '1px solid rgba(255,255,255,0.08)', borderRadius: 12,
                    background: 'rgba(255,255,255,0.04)', color: '#f0f2f5',
                    fontSize: '0.88rem', outline: 'none', boxSizing: 'border-box',
                  }}
                  onKeyDown={e => { if (e.key === 'Enter') createProject() }}
                />
                <input
                  value={newDesc}
                  onChange={e => setNewDesc(e.target.value)}
                  placeholder="Description (optional)"
                  style={{
                    width: '100%', height: 44, padding: '0 14px',
                    border: '1px solid rgba(255,255,255,0.08)', borderRadius: 12,
                    background: 'rgba(255,255,255,0.04)', color: '#f0f2f5',
                    fontSize: '0.88rem', outline: 'none', boxSizing: 'border-box',
                  }}
                />
                <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 6 }}>
                  <button onClick={() => { setShowNewProject(false); setNewName(''); setNewDesc('') }} style={{
                    padding: '9px 16px', borderRadius: 10, fontSize: '0.8rem', fontWeight: 600,
                    border: '1px solid rgba(255,255,255,0.08)',
                    background: 'transparent', color: '#94a3b8', cursor: 'pointer',
                  }}>
                    Cancel
                  </button>
                  <button onClick={createProject} disabled={creating || !newName.trim()} style={{
                    padding: '9px 20px', borderRadius: 10, fontSize: '0.8rem', fontWeight: 700,
                    border: 'none', background: !newName.trim() ? '#1a2e26' : 'linear-gradient(135deg, #a9a5f3, #8580e0)',
                    color: !newName.trim() ? '#4a5568' : 'white', cursor: !newName.trim() ? 'not-allowed' : 'pointer',
                    display: 'flex', alignItems: 'center', gap: 6,
                  }}>
                    {creating ? <><Loader2 size={14} /> Creating...</> : <><Plus size={14} /> Create & Open</>}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* PROJECT GRID */}
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: 60, color: '#4a5568' }}>
            <Loader2 size={24} style={{ animation: 'spin 0.8s linear infinite' }} />
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
          </div>
        ) : filteredProjects.length === 0 ? (
          <div style={{
            textAlign: 'center', padding: '60px 24px',
            border: '1px dashed rgba(255,255,255,0.08)', borderRadius: 20,
            background: 'rgba(255,255,255,0.015)',
          }}>
            <div style={{ fontSize: '2.5rem', marginBottom: 12 }}>🚀</div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: 8 }}>
              {search ? 'No matching projects' : 'No projects yet'}
            </h3>
            <p style={{ color: '#6b7280', fontSize: '0.85rem', marginBottom: 22 }}>
              {search ? 'Try a different search term.' : 'Create your first project or pick a Quick Start template above.'}
            </p>
            {!search && (
              <button onClick={() => setShowNewProject(true)} style={{
                padding: '10px 22px', borderRadius: 12, fontSize: '0.85rem', fontWeight: 700,
                border: 'none', background: 'linear-gradient(135deg, #a9a5f3, #8580e0)',
                color: 'white', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 8,
              }}>
                <Plus size={16} /> Create your first project
              </button>
            )}
          </div>
        ) : (
          <div style={{
            display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
            gap: 16,
          }}>
            {filteredProjects.map((project, i) => (
              <div key={project.id} onClick={() => router.push(`/workspace/${project.id}`)} style={{
                padding: 20, borderRadius: 16,
                border: '1px solid rgba(132,146,255,0.34)',
                background: 'rgba(8,21,62,0.82)',
                backdropFilter: 'blur(18px)',
                boxShadow: '0 18px 44px rgba(3,8,26,0.45)',
                cursor: 'pointer',
                transition: 'all 0.22s cubic-bezier(0.2, 0.8, 0.2, 1)',
                opacity: mounted ? 1 : 0, transform: mounted ? 'translateY(0)' : 'translateY(16px)',
                transitionDelay: `${Math.min(i, 8) * 0.03}s`,
                display: 'flex', flexDirection: 'column',
              }}
                onMouseEnter={e => {
                  e.currentTarget.style.borderColor = 'rgba(134,162,255,0.65)'
                  e.currentTarget.style.background = 'rgba(12,30,84,0.88)'
                  e.currentTarget.style.transform = 'translateY(-3px)'
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.borderColor = 'rgba(132,146,255,0.34)'
                  e.currentTarget.style.background = 'rgba(8,21,62,0.82)'
                  e.currentTarget.style.transform = 'none'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{
                      width: 34, height: 34, borderRadius: 10,
                      background: 'rgba(169,165,243,0.1)', border: '1px solid rgba(169,165,243,0.2)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1rem',
                    }}>
                      {project.name.includes('SaaS') ? '⚡' : project.name.includes('Store') ? '🛒' : project.name.includes('Blog') ? '📝' : project.name.includes('Dash') ? '📊' : '🧩'}
                    </span>
                    {project.versions?.[0] && (
                      <span style={{
                        fontSize: '0.64rem', fontWeight: 700, padding: '2px 8px', borderRadius: 9999,
                        background: 'rgba(169,165,243,0.12)', color: '#c4c1ff',
                        border: '1px solid rgba(169,165,243,0.2)',
                      }}>
                        v{project.versions[0].versionNumber}
                      </span>
                    )}
                  </div>
                  <div style={{ display: 'flex', gap: 4 }}>
                    <a href={`/api/projects/${project.id}/download`} onClick={e => e.stopPropagation()} title="Download ZIP" style={{
                      padding: 7, borderRadius: 8, border: '1px solid rgba(255,255,255,0.06)',
                      background: 'rgba(255,255,255,0.03)', color: '#94a3b8', cursor: 'pointer',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                      <Download size={13} />
                    </a>
                    <button onClick={(e) => handleDelete(project.id, e)} title="Delete project" style={{
                      padding: 7, borderRadius: 8, border: '1px solid rgba(255,255,255,0.06)',
                      background: 'rgba(255,255,255,0.03)', color: '#94a3b8', cursor: 'pointer',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
                <h3 style={{ fontSize: '0.98rem', fontWeight: 700, margin: '0 0 6px', color: '#f8fafc', letterSpacing: '-0.02em' }}>
                  {project.name}
                </h3>
                <p style={{
                  fontSize: '0.78rem', color: '#8b96a5', margin: '0 0 auto', lineHeight: 1.5, minHeight: 36,
                  display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden',
                }}>
                  {project.description || 'AI-generated workspace project'}
                </p>
                <div style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  marginTop: 16, paddingTop: 12, borderTop: '1px solid rgba(255,255,255,0.05)',
                  fontSize: '0.74rem', color: '#64748b',
                }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                    <Clock size={12} /> {new Date(project.updatedAt).toLocaleDateString()}
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, color: '#c4c1ff', fontWeight: 600 }}>
                    Open Studio <ArrowUpRight size={13} />
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
