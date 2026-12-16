'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { safeGetUser, StoredUser } from '@/lib/storage'

export default function LandingPage() {
  const router = useRouter()
  const [user, setUser] = useState<StoredUser | null>(null)
  const [animating, setAnimating] = useState(true)
  const [quickPrompt, setQuickPrompt] = useState('')

  useEffect(() => {
    const u = safeGetUser()
    if (u) setUser(u)
  }, [])

  const bars = useMemo(() => {
    const count = 62
    const hexLerp = (a: string, b: string, t: number) => {
      const pa = parseInt(a.slice(1), 16)
      const pb = parseInt(b.slice(1), 16)
      const r = Math.round(((pa >> 16) & 255) + (((pb >> 16) & 255) - ((pa >> 16) & 255)) * t)
      const g = Math.round(((pa >> 8) & 255) + (((pb >> 8) & 255) - ((pa >> 8) & 255)) * t)
      const bl = Math.round((pa & 255) + ((pb & 255) - (pa & 255)) * t)
      return `rgb(${r},${g},${bl})`
    }
    return Array.from({ length: count }, (_, i) => {
      const p = i / (count - 1)
      const mainBurst = Math.exp(-Math.pow((p - 0.25) / 0.045, 2)) * 24
      const bump1 = Math.exp(-Math.pow((p - 0.33) / 0.055, 2)) * 12
      const bump2 = Math.exp(-Math.pow((p - 0.68) / 0.06, 2)) * 11
      const ripple = (Math.sin(i * 1.9) * 0.5 + 0.5) * 4
      const h = Math.min(32, Math.max(4, 5 + mainBurst + bump1 + bump2 + ripple))
      const color = p < 0.5
        ? hexLerp('#5560FF', '#86A2FF', p * 2)
        : hexLerp('#86A2FF', '#A083FF', (p - 0.5) * 2)
      return { h, color, delay: ((i % 12) * -0.13).toFixed(2) }
    })
  }, [])

  const goStudio = (e?: React.FormEvent) => {
    if (e) e.preventDefault()
    if (!user) {
      router.push('/signup')
      return
    }
    if (quickPrompt.trim()) {
      router.push(`/dashboard?prompt=${encodeURIComponent(quickPrompt.trim())}`)
      return
    }
    router.push('/dashboard')
  }

  return (
    <div className="mm-viewport">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=Inter:wght@400;500;600&family=Newsreader:opsz,wght@6..72,500&display=swap');

        :root {
          --u: max(calc(100vw / 1440), calc(100vh / 900));
        }
        .mm-viewport {
          position: relative;
          width: 100%;
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
          background: #060b1e;
          color: #ffffff;
          -webkit-font-smoothing: antialiased;
        }
        .mm-frame {
          position: relative;
          width: calc(1440 * var(--u));
          height: calc(900 * var(--u));
          flex-shrink: 0;
          overflow: hidden;
        }
        .mm-plate {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
          pointer-events: none;
        }
        .mm-video {
          position: absolute;
          top: 0;
          left: -5.556%;
          width: 111.111%;
          height: 100%;
          object-fit: cover;
          pointer-events: none;
        }
        .mm-lighting {
          position: absolute;
          inset: 0;
          mix-blend-mode: screen;
          pointer-events: none;
          overflow: hidden;
        }
        .mm-bloom {
          position: absolute;
          border-radius: 50%;
          filter: blur(calc(48 * var(--u)));
          animation: mmBloom 5.2s ease-in-out infinite;
        }
        .mm-bloom-pink {
          left: 34%; top: 28%;
          width: calc(320 * var(--u)); height: calc(240 * var(--u));
          background: radial-gradient(circle, rgba(244, 114, 182, 0.32), transparent 70%);
        }
        .mm-bloom-amber {
          left: 56%; top: 40%;
          width: calc(260 * var(--u)); height: calc(200 * var(--u));
          background: radial-gradient(circle, rgba(251, 191, 36, 0.24), transparent 70%);
          animation-delay: -1.7s;
        }
        .mm-bloom-peri {
          left: 44%; top: 22%;
          width: calc(360 * var(--u)); height: calc(260 * var(--u));
          background: radial-gradient(circle, rgba(134, 162, 255, 0.3), transparent 70%);
          animation-delay: -3.2s;
        }
        @keyframes mmBloom {
          0%, 100% { opacity: 0.35; }
          50% { opacity: 1; }
        }
        .mm-sweep {
          position: absolute;
          top: -20%; left: -45%;
          width: 34%; height: 150%;
          background: linear-gradient(105deg, transparent 0%, rgba(223,227,251,0.08) 45%, rgba(255,240,220,0.14) 50%, rgba(223,227,251,0.06) 55%, transparent 100%);
          transform: skewX(-18deg);
          animation: mmSweep 7s ease-in-out infinite;
        }
        @keyframes mmSweep {
          0% { transform: translateX(0) skewX(-18deg); opacity: 0; }
          18% { opacity: 1; }
          55% { transform: translateX(460%) skewX(-18deg); opacity: 0.85; }
          70%, 100% { transform: translateX(460%) skewX(-18deg); opacity: 0; }
        }

        /* Top Nav */
        .mm-nav {
          position: fixed;
          top: 22px;
          right: 28px;
          z-index: 20;
          display: flex;
          align-items: center;
          gap: 10px;
          font-family: 'IBM Plex Mono', monospace;
        }
        .mm-nav-link {
          padding: 8px 14px;
          border-radius: 999px;
          background: rgba(8, 21, 62, 0.76);
          backdrop-filter: blur(14px);
          border: 1px solid rgba(132, 146, 255, 0.34);
          color: #dfe3fb;
          font-size: 12px;
          text-decoration: none;
          transition: border-color 0.2s, transform 0.2s;
        }
        .mm-nav-link:hover {
          border-color: rgba(134, 162, 255, 0.7);
          transform: translateY(-1px);
        }
        .mm-nav-cta {
          padding: 8px 16px;
          border-radius: 999px;
          border: none;
          background: #eef1ff;
          color: #08153e;
          font-family: 'Inter', sans-serif;
          font-size: 12.5px;
          font-weight: 600;
          cursor: pointer;
          text-decoration: none;
          transition: transform 0.2s;
        }
        .mm-nav-cta:hover { transform: scale(1.04); }

        /* Frame Typography & Player Card */
        .mm-wordmark {
          position: absolute;
          left: 50%;
          top: calc(74 * var(--u));
          transform: translateX(-50%);
          font-family: 'Newsreader', Georgia, serif;
          font-weight: 500;
          font-size: calc(128 * var(--u));
          line-height: 1;
          letter-spacing: 0.04em;
          color: #ffffff;
          text-shadow: 0 calc(10 * var(--u)) calc(34 * var(--u)) rgba(6, 14, 42, 0.68);
          white-space: nowrap;
          user-select: none;
          animation: mmWordIn 0.9s cubic-bezier(0.2, 0.8, 0.2, 1) both;
        }
        @keyframes mmWordIn {
          from { opacity: 0; filter: blur(18px); transform: translateX(-50%) scale(1.04); }
          to { opacity: 1; filter: blur(0); transform: translateX(-50%) scale(1); }
        }
        .mm-subtitle {
          position: absolute;
          left: 50%;
          top: calc(222 * var(--u));
          transform: translateX(-50%);
          font-family: 'Inter', sans-serif;
          font-weight: 400;
          font-size: calc(32 * var(--u));
          line-height: 1.15;
          color: #dfe3fb;
          white-space: nowrap;
        }
        .mm-label {
          position: absolute;
          left: 50%;
          top: calc(315 * var(--u));
          transform: translateX(calc(-50% + 10 * var(--u)));
          font-family: 'IBM Plex Mono', monospace;
          font-size: calc(12.6 * var(--u));
          letter-spacing: 0.05em;
          color: #b9c4ea;
          white-space: nowrap;
        }
        .mm-card {
          position: absolute;
          left: calc(412.5 * var(--u));
          top: calc(350 * var(--u));
          width: calc(623.5 * var(--u));
          height: calc(196 * var(--u));
          border-radius: calc(16 * var(--u));
          background: rgba(8, 21, 62, 0.84);
          backdrop-filter: blur(calc(18 * var(--u)));
          -webkit-backdrop-filter: blur(calc(18 * var(--u)));
          border: 1px solid rgba(132, 146, 255, 0.38);
          box-shadow: 0 calc(28 * var(--u)) calc(64 * var(--u)) rgba(3, 8, 26, 0.62);
        }
        .mm-cover {
          position: absolute;
          left: calc(18.5 * var(--u));
          top: calc(18 * var(--u));
          width: calc(158 * var(--u));
          height: calc(158 * var(--u));
          border-radius: calc(8 * var(--u));
          overflow: hidden;
          background: #0d173c;
        }
        .mm-cover img {
          width: 100%; height: 100%; object-fit: cover; display: block;
        }
        .mm-cover-mark {
          position: absolute;
          left: calc(10 * var(--u));
          bottom: calc(8 * var(--u));
          font-family: 'Newsreader', Georgia, serif;
          font-weight: 500;
          font-size: calc(19 * var(--u));
          color: #ffffff;
          text-shadow: 0 2px 10px rgba(0, 0, 0, 0.65);
        }
        .mm-ep-title {
          position: absolute;
          left: calc(202.5 * var(--u));
          top: calc(26 * var(--u));
          font-family: 'Inter', sans-serif;
          font-weight: 500;
          font-size: calc(19.5 * var(--u));
          line-height: calc(24.5 * var(--u));
          color: #ffffff;
          max-width: calc(395 * var(--u));
        }
        .mm-prompt-input {
          position: absolute;
          left: calc(202.5 * var(--u));
          top: calc(84 * var(--u));
          width: calc(395 * var(--u));
          height: calc(34 * var(--u));
          padding: 0 calc(10 * var(--u));
          border-radius: calc(7 * var(--u));
          border: 1px solid rgba(132, 146, 255, 0.32);
          background: rgba(6, 14, 42, 0.68);
          color: #ffffff;
          font-family: 'IBM Plex Mono', monospace;
          font-size: calc(11.5 * var(--u));
          outline: none;
        }
        .mm-prompt-input::placeholder { color: #7583bd; }
        .mm-waveform {
          position: absolute;
          left: calc(203 * var(--u));
          top: calc(138 * var(--u));
          width: calc(335 * var(--u));
          height: calc(34 * var(--u));
          display: flex;
          align-items: center;
          justify-content: space-between;
          overflow: hidden;
        }
        .mm-bar {
          width: calc(1.9 * var(--u));
          border-radius: 999px;
          transform-origin: center;
          filter: drop-shadow(0 0 calc(4 * var(--u)) rgba(134, 162, 255, 0.35));
          animation: mmBar 1.6s ease-in-out infinite;
        }
        .mm-waveform.paused .mm-bar { animation-play-state: paused; }
        @keyframes mmBar {
          0%, 100% { transform: scaleY(0.72); }
          50% { transform: scaleY(1.08); }
        }
        .mm-play-btn {
          position: absolute;
          left: calc(566.5 * var(--u));
          top: calc(136.5 * var(--u));
          width: calc(37 * var(--u));
          height: calc(37 * var(--u));
          border-radius: 50%;
          border: none;
          background: #eef1ff;
          color: #08153e;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: transform 0.22s ease, box-shadow 0.22s ease;
        }
        .mm-play-btn:hover {
          transform: scale(1.08);
          box-shadow: 0 0 0 calc(6 * var(--u)) rgba(134, 162, 255, 0.24);
        }
        .mm-about-head {
          position: absolute;
          left: calc(414 * var(--u));
          top: calc(598 * var(--u));
          font-family: 'IBM Plex Mono', monospace;
          font-size: calc(13 * var(--u));
          color: #b9c4ea;
          letter-spacing: 0.04em;
        }
        .mm-about-copy {
          position: absolute;
          left: calc(414 * var(--u));
          top: calc(628 * var(--u));
          font-family: 'IBM Plex Mono', monospace;
          font-size: calc(13.5 * var(--u));
          line-height: calc(19.3 * var(--u));
          color: rgba(223, 227, 251, 0.88);
        }
        .mm-platforms {
          position: absolute;
          left: calc(414 * var(--u));
          top: calc(762 * var(--u));
          font-family: 'IBM Plex Mono', monospace;
          font-size: calc(11.4 * var(--u));
          color: #b9c4ea;
          letter-spacing: 0.04em;
        }
        .mm-icons {
          position: absolute;
          left: calc(710 * var(--u));
          top: calc(757 * var(--u));
          display: flex;
          align-items: center;
          gap: calc(11.7 * var(--u));
        }
        .mm-icon {
          width: calc(21.5 * var(--u));
          height: calc(21.5 * var(--u));
          border-radius: 50%;
          background: #ffffff;
          color: #08153e;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          text-decoration: none;
          transition: transform 0.2s ease;
        }
        .mm-icon:hover { transform: translateY(-2px); }

        @media (max-width: 820px) {
          .mm-viewport { overflow-y: auto; display: block; }
          .mm-frame {
            width: 100%; min-height: 100svh; height: auto;
            padding: 78px 20px 48px;
            display: flex; flex-direction: column; align-items: center;
          }
          .mm-plate, .mm-video, .mm-lighting { position: fixed; }
          .mm-wordmark, .mm-subtitle, .mm-label, .mm-card, .mm-about-head, .mm-about-copy, .mm-platforms, .mm-icons {
            position: relative; left: auto; top: auto; transform: none;
          }
          .mm-wordmark { font-size: clamp(54px, 16vw, 88px); margin-bottom: 10px; }
          .mm-subtitle { font-size: 20px; margin-bottom: 22px; }
          .mm-label { font-size: 11px; margin-bottom: 14px; }
          .mm-card {
            width: 100%; max-width: 420px; height: auto; padding: 16px; border-radius: 16px;
            display: flex; flex-direction: column; gap: 12px; margin-bottom: 26px;
          }
          .mm-cover { position: relative; left: auto; top: auto; width: 100%; height: 140px; }
          .mm-cover-mark { font-size: 16px; }
          .mm-ep-title { position: relative; left: auto; top: auto; font-size: 18px; line-height: 23px; max-width: none; }
          .mm-prompt-input { position: relative; left: auto; top: auto; width: 100%; height: 38px; font-size: 12px; }
          .mm-waveform { position: relative; left: auto; top: auto; width: 100%; height: 30px; }
          .mm-bar { width: 2px; }
          .mm-play-btn { position: relative; left: auto; top: auto; align-self: flex-end; width: 38px; height: 38px; }
          .mm-about-head, .mm-about-copy, .mm-platforms, .mm-icons { width: 100%; max-width: 420px; }
          .mm-about-head { font-size: 12px; margin-bottom: 8px; }
          .mm-about-copy { font-size: 13px; line-height: 19px; margin-bottom: 20px; }
          .mm-platforms { font-size: 11px; margin-bottom: 12px; }
          .mm-icons { gap: 12px; }
          .mm-icon { width: 26px; height: 26px; }
        }
        @media (prefers-reduced-motion: reduce) {
          .mm-video, .mm-lighting, .mm-bloom, .mm-sweep { display: none !important; }
          .mm-bar, .mm-wordmark { animation: none !important; }
        }
      `}</style>

      {/* Top Navigation */}
      <nav className="mm-nav" aria-label="Primary">
        <Link href="/community" className="mm-nav-link">Community</Link>
        {user ? (
          <Link href="/dashboard" className="mm-nav-cta">Open Studio</Link>
        ) : (
          <>
            <Link href="/login" className="mm-nav-link">Sign in</Link>
            <Link href="/signup" className="mm-nav-cta">Get started</Link>
          </>
        )}
      </nav>

      <main className="mm-frame">
        <img
          className="mm-plate"
          src="https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/7a7598ba-a6f8-42b4-ac39-98279dac4192.jpg"
          alt=""
          aria-hidden="true"
        />
        <video
          className="mm-video"
          src="https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/d41b8c1d-f175-43b3-af22-7081133aa8de.mp4"
          autoPlay
          muted
          loop
          playsInline
          aria-hidden="true"
        />

        <div className="mm-lighting" aria-hidden="true">
          <div className="mm-bloom mm-bloom-pink" />
          <div className="mm-bloom mm-bloom-amber" />
          <div className="mm-bloom mm-bloom-peri" />
          <div className="mm-sweep" />
        </div>

        <h1 className="mm-wordmark">SimplyUI</h1>
        <p className="mm-subtitle">AI-Powered UI Studio</p>
        <p className="mm-label">DESCRIBE AN INTERFACE TO BUILD LIVE</p>

        <form className="mm-card" onSubmit={goStudio}>
          <div className="mm-cover">
            <img
              src="https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/6f03fd17-7c05-4c28-a079-6c53f2d397e6.webp"
              alt="SimplyUI Studio Preview"
            />
            <span className="mm-cover-mark">SimplyUI</span>
          </div>

          <h2 className="mm-ep-title">
            From Plain English to Sandboxed<br />React &amp; HTML Apps
          </h2>

          <input
            className="mm-prompt-input"
            value={quickPrompt}
            onChange={e => setQuickPrompt(e.target.value)}
            placeholder="Describe a UI (e.g. 'Luxury rooftop hotel booking')..."
          />

          <div
            className={`mm-waveform ${animating ? '' : 'paused'}`}
            onClick={() => setAnimating(a => !a)}
            title="Toggle waveform motion"
            aria-hidden="true"
          >
            {bars.map((b, idx) => (
              <span
                key={idx}
                className="mm-bar"
                style={{
                  height: `calc(${b.h.toFixed(1)} * var(--u))`,
                  background: b.color,
                  animationDelay: `${b.delay}s`,
                }}
              />
            ))}
          </div>

          <button className="mm-play-btn" type="submit" aria-label="Launch Studio">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
              <path d="M8 5.5v13l10.5-6.5L8 5.5z" />
            </svg>
          </button>
        </form>

        <p className="mm-about-head">ABOUT</p>
        <p className="mm-about-copy">
          <span style={{ display: 'block' }}>SimplyUI turns natural language into interactive React TSX and</span>
          <span style={{ display: 'block' }}>standalone HTML interfaces inside an isolated canvas sandbox.</span>
          <span style={{ display: 'block' }}>Refine colors, fonts, and copy directly with zero AI tokens,</span>
          <span style={{ display: 'block' }}>then export a complete Next.js project or share to the community.</span>
        </p>

        <p className="mm-platforms">JUMP STRAIGHT INTO YOUR WORKSPACE</p>
        <div className="mm-icons">
          <Link className="mm-icon" href={user ? '/dashboard' : '/signup'} title="Studio" aria-label="Open Studio">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
              <rect x="4" y="4" width="16" height="16" rx="3" />
              <path d="M9 4v16" />
            </svg>
          </Link>
          <Link className="mm-icon" href="/community" title="Community Gallery" aria-label="Community Gallery">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
              <path d="M6 10v4M10 7v10M14 5v14M18 9v6" />
            </svg>
          </Link>
          <Link className="mm-icon" href="/login" title="Sign In" aria-label="Sign In">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
              <circle cx="12" cy="8" r="4" />
              <path d="M5 20a7 7 0 0 1 14 0" />
            </svg>
          </Link>
          <Link className="mm-icon" href="/signup" title="Create Account" aria-label="Create Account">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
              <path d="M12 5v14M5 12h14" />
            </svg>
          </Link>
        </div>
      </main>
    </div>
  )
}
