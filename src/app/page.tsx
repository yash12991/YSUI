'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { safeGetUser, StoredUser } from '@/lib/storage'

const STACK_PARTNERS = [
  {
    name: 'react 18',
    icon: (
      <svg width="36" height="36" viewBox="0 0 44 44" fill="none" aria-hidden="true">
        <path d="M24 6L12 24h9l-3 14 14-18h-9l1-14z" fill="#eceaf4" />
        <path d="M30 10L22 22h6l-2 10 9-12h-6l1-10z" fill="#eceaf4" opacity="0.65" />
      </svg>
    ),
  },
  {
    name: 'next.js',
    icon: (
      <svg width="36" height="36" viewBox="0 0 44 44" fill="none" aria-hidden="true">
        <path d="M33 15A13 13 0 1 0 33 29" stroke="#eceaf4" strokeWidth="4.2" strokeLinecap="round" />
        <path d="M28 18A7 7 0 1 0 28 26" stroke="#eceaf4" strokeWidth="4.2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    name: '0-tok edit',
    icon: (
      <svg width="36" height="36" viewBox="0 0 44 44" fill="none" aria-hidden="true">
        <circle cx="22" cy="11" r="7" fill="#eceaf4" />
        <circle cx="22" cy="33" r="7" fill="#eceaf4" />
        <circle cx="11" cy="22" r="7" fill="#eceaf4" />
        <circle cx="33" cy="22" r="7" fill="#eceaf4" />
        <rect x="17" y="17" width="10" height="10" fill="#100c20" />
      </svg>
    ),
  },
  {
    name: 'sandbox',
    icon: (
      <svg width="36" height="36" viewBox="0 0 44 44" fill="none" aria-hidden="true">
        <path d="M22 7L38 35H6L22 7z" fill="#eceaf4" />
        <path d="M22 18L30 35H14L22 18z" fill="#100c20" opacity="0.7" />
      </svg>
    ),
  },
  {
    name: 'supabase',
    icon: (
      <svg width="36" height="36" viewBox="0 0 44 44" fill="none" aria-hidden="true">
        <polygon points="22,6 36,14 36,30 22,38 8,30 8,14" stroke="#eceaf4" strokeWidth="4.2" fill="none" />
        <circle cx="22" cy="22" r="5" fill="#eceaf4" />
      </svg>
    ),
  },
]

const SERVICES = [
  {
    num: '/01',
    title: 'Always-on studio',
    desc: 'Describe any interface in plain English and watch it render in an isolated sandbox.',
    icon: (
      <svg width="110" height="110" viewBox="0 0 120 120" fill="none" aria-hidden="true">
        <circle cx="60" cy="60" r="46" stroke="currentColor" strokeOpacity="0.22" strokeWidth="1.5" />
        <circle cx="60" cy="60" r="30" stroke="#a9a5f3" strokeWidth="2" strokeDasharray="6 6" />
        <path d="M60 22C74 22 86 30 92 42L60 60V22Z" fill="#a9a5f3" fillOpacity="0.4" />
        <circle cx="60" cy="60" r="8" fill="#f8ec9e" />
      </svg>
    ),
  },
  {
    num: '/02',
    title: 'Visual edit\non autopilot',
    desc: 'Swap palettes, tune surface radius, and edit copy directly without burning AI tokens.',
    icon: (
      <svg width="110" height="110" viewBox="0 0 120 120" fill="none" aria-hidden="true">
        <rect x="26" y="28" width="68" height="20" rx="6" fill="#a9a5f3" fillOpacity="0.35" stroke="#a9a5f3" strokeWidth="1.5" />
        <rect x="26" y="54" width="68" height="20" rx="6" fill="#9898ea" fillOpacity="0.45" stroke="#c4c1ff" strokeWidth="1.5" />
        <rect x="26" y="80" width="68" height="16" rx="6" fill="#f8ec9e" fillOpacity="0.85" />
        <circle cx="80" cy="38" r="3.5" fill="#f8ec9e" />
        <circle cx="80" cy="64" r="3.5" fill="#f8ec9e" />
      </svg>
    ),
  },
  {
    num: '/03',
    title: 'One-click export',
    desc: 'Inspect syntax-highlighted TSX, generate reusable prompts, or download a Next.js ZIP.',
    icon: (
      <svg width="110" height="110" viewBox="0 0 120 120" fill="none" aria-hidden="true">
        <path d="M60 18L94 32V58C94 80 79 97 60 104C41 97 26 80 26 58V32L60 18Z" fill="#a9a5f3" fillOpacity="0.28" stroke="#c4c1ff" strokeWidth="2" />
        <path d="M46 60L56 70L76 48" stroke="#f8ec9e" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
]

function ArrowIcon({ color = 'currentColor', size = 13 }: { color?: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M5 12h13M13 6l6 6-6 6" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export default function LandingPage() {
  const router = useRouter()
  const [user, setUser] = useState<StoredUser | null>(null)
  const [visualModeOn, setVisualModeOn] = useState(true)
  const [activeCard, setActiveCard] = useState<number | null>(null)

  useEffect(() => {
    const u = safeGetUser()
    if (u) setUser(u)
  }, [])

  const goStudio = () => router.push(user ? '/dashboard' : '/signup')

  return (
    <div id="top" className="nw-page">
      <style>{`
        .nw-page {
          min-height: 100vh;
          background: #fcfcfc;
          color: #141123;
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
          padding: 10px 15px 15px;
          -webkit-font-smoothing: antialiased;
        }
        .nw-frame {
          position: relative;
          background: #100c20;
          border-radius: 30px;
          padding: 26px 32px 35px;
          min-height: 760px;
          display: flex;
          flex-direction: column;
        }
        .nw-stage {
          position: relative;
          flex: 1;
          background: #e8e8e8;
          border-radius: 34px;
          overflow: hidden;
          display: grid;
          grid-template-columns: 1.05fr 0.95fr;
          align-items: center;
          padding: 110px 56px 90px;
          gap: 32px;
        }
        /* Notched cut-out tabs */
        .nw-tab-tl {
          position: absolute;
          top: 26px;
          left: 32px;
          z-index: 4;
          background: #100c20;
          height: 84px;
          padding: 0 28px 0 18px;
          border-bottom-right-radius: 38px;
          display: flex;
          align-items: center;
          gap: 12px;
          color: #ffffff;
          text-decoration: none;
        }
        .nw-tab-tr {
          position: absolute;
          top: 26px;
          right: 32px;
          z-index: 4;
          background: #100c20;
          height: 84px;
          padding: 0 18px 0 28px;
          border-bottom-left-radius: 38px;
          display: flex;
          align-items: center;
          gap: 14px;
        }
        .nw-tab-bl {
          position: absolute;
          bottom: 35px;
          left: 32px;
          z-index: 4;
          background: #100c20;
          height: 60px;
          padding: 0 26px 0 20px;
          border-top-right-radius: 36px;
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .nw-nav-pill {
          position: absolute;
          top: 46px;
          left: 50%;
          transform: translateX(-50%);
          z-index: 4;
          height: 46px;
          padding: 0 24px;
          border: 1px solid #141123;
          border-radius: 999px;
          display: flex;
          align-items: center;
          gap: 28px;
          font-size: 14.5px;
          color: #141123;
          background: rgba(232,232,232,0.85);
          backdrop-filter: blur(8px);
          white-space: nowrap;
        }
        .nw-nav-pill a {
          color: #141123;
          text-decoration: none;
          transition: opacity 0.25s;
        }
        .nw-nav-pill a:hover { opacity: 0.55; }

        /* Velvet & ceramic sculpture */
        .nw-sculpture {
          position: relative;
          height: 460px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .nw-velvet {
          position: absolute;
          width: 410px;
          height: 410px;
          border-radius: 44% 56% 52% 48% / 46% 42% 58% 54%;
          background: radial-gradient(circle at 30% 30%, #f8ec9e 0%, #a9a5f3 38%, #6b66d4 72%, #1c1636 100%);
          filter: blur(0.5px);
          box-shadow: inset 0 18px 40px rgba(255,255,255,0.45), 0 36px 80px rgba(20,17,35,0.22);
          transition: transform 0.8s cubic-bezier(.2,.8,.2,1), border-radius 0.8s;
          animation: nwFloat 7s ease-in-out infinite;
        }
        .nw-velvet-2 {
          position: absolute;
          width: 350px;
          height: 350px;
          border-radius: 58% 42% 46% 54% / 52% 58% 42% 48%;
          background: linear-gradient(145deg, rgba(169,165,243,0.85), rgba(152,152,234,0.65), rgba(248,236,158,0.55));
          box-shadow: inset 0 10px 30px rgba(255,255,255,0.5);
          animation: nwFloatRev 9s ease-in-out infinite;
        }
        .nw-shield {
          position: relative;
          z-index: 2;
          width: 196px;
          height: 224px;
          border-radius: 36px 36px 96px 96px;
          background: linear-gradient(165deg, #ffffff 0%, #f1f0f5 62%, #d8d6e4 100%);
          box-shadow: 0 28px 60px rgba(16,12,32,0.28), inset 0 4px 12px rgba(255,255,255,0.95);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 10px;
          color: #141123;
          transition: transform 0.5s;
        }
        @keyframes nwFloat {
          0%, 100% { transform: translateY(0) rotate(0deg) scale(1); }
          50% { transform: translateY(-10px) rotate(3deg) scale(1.02); }
        }
        @keyframes nwFloatRev {
          0%, 100% { transform: translateY(4px) rotate(0deg); }
          50% { transform: translateY(-8px) rotate(-4deg); }
        }

        /* Panels 2 & 3 */
        .nw-panel {
          position: relative;
          margin-top: 15px;
          background: #100c20;
          border-radius: 30px;
          color: #ffffff;
          padding: 64px 66px 70px;
          overflow: hidden;
        }
        .nw-marquee-wrap {
          margin: 56px -66px 0;
          overflow: hidden;
        }
        .nw-marquee-track {
          display: flex;
          gap: 22px;
          width: max-content;
          animation: nwMarquee 26s linear infinite;
        }
        .nw-marquee-wrap:hover .nw-marquee-track {
          animation-play-state: paused;
        }
        @keyframes nwMarquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .nw-partner-card {
          width: 260px;
          height: 170px;
          border: 1.5px solid rgba(255,255,255,0.45);
          border-radius: 16px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          font-size: 32px;
          font-weight: 500;
          letter-spacing: -0.02em;
          color: #eceaf4;
          flex-shrink: 0;
        }

        /* Service Cards */
        .nw-cards-grid {
          margin-top: 52px;
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 28px;
        }
        .nw-card {
          position: relative;
          aspect-ratio: 418 / 480;
          border-radius: 22px;
          cursor: pointer;
          overflow: hidden;
          outline: none;
        }
        .nw-face {
          position: absolute;
          inset: 0;
          border-radius: 22px;
          padding: 28px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: space-between;
          text-align: center;
          transition: opacity 0.55s cubic-bezier(.2,.8,.2,1);
        }
        .nw-face-dark {
          border: 1px solid rgba(196,193,255,0.5);
          background: transparent;
          color: #ffffff;
          opacity: 1;
        }
        .nw-face-butter {
          background: #f8ec9e;
          color: #141123;
          opacity: 0;
        }
        .nw-card:hover .nw-face-dark,
        .nw-card.is-on .nw-face-dark { opacity: 0; }
        .nw-card:hover .nw-face-butter,
        .nw-card.is-on .nw-face-butter { opacity: 1; }

        .nw-num-tab {
          position: absolute;
          top: -1px;
          left: -1px;
          width: 84px;
          height: 52px;
          border-bottom-right-radius: 18px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 20px;
          letter-spacing: -0.02em;
          font-weight: 500;
        }

        @media (max-width: 900px) {
          .nw-page { padding: 6px; }
          .nw-frame { padding: 14px; min-height: auto; border-radius: 24px; }
          .nw-stage {
            grid-template-columns: 1fr;
            padding: 130px 22px 96px;
            border-radius: 24px;
          }
          .nw-tab-tl { top: 14px; left: 14px; height: 58px; padding: 0 18px 0 14px; border-bottom-right-radius: 24px; }
          .nw-tab-tr { top: 14px; right: 14px; height: 58px; padding: 0 14px 0 18px; border-bottom-left-radius: 24px; }
          .nw-tab-bl { bottom: 14px; left: 14px; height: 50px; border-top-right-radius: 24px; }
          .nw-nav-pill { display: none; }
          .nw-sculpture { height: 300px; order: 2; }
          .nw-velvet { width: 260px; height: 260px; }
          .nw-velvet-2 { width: 220px; height: 220px; }
          .nw-shield { width: 150px; height: 170px; }
          .nw-panel { padding: 42px 22px; border-radius: 24px; }
          .nw-marquee-wrap { margin: 36px -22px 0; }
          .nw-cards-grid { grid-template-columns: 1fr; }
        }
      `}</style>

      {/* SECTION 1: NOTCHED HERO */}
      <header className="nw-frame">
        {/* Top-Left Logo Notch */}
        <Link href="#top" className="nw-tab-tl">
          <span style={{
            width: 34,
            height: 34,
            borderRadius: 9,
            border: '1.6px solid #ffffff',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M12 1.5c.6 5.6 4.9 9.9 10.5 10.5-5.6.6-9.9 4.9-10.5 10.5C11.4 16.9 7.1 12.6 1.5 12 7.1 11.4 11.4 7.1 12 1.5z" fill="#ffffff" />
            </svg>
          </span>
          <span style={{ fontSize: 20, fontWeight: 500, letterSpacing: '0.01em' }}>SIMPLYUI</span>
        </Link>

        {/* Top-Center Nav Pill on Stage */}
        <nav aria-label="Main" className="nw-nav-pill">
          <a href="#services">Services</a>
          <a href="#partners">Stack</a>
          <Link href="/community">Community</Link>
          <Link href={user ? '/dashboard' : '/login'}>{user ? 'Dashboard' : 'Sign in'}</Link>
        </nav>

        {/* Top-Right CTA Notch */}
        <div className="nw-tab-tr">
          <span style={{
            height: 40,
            padding: '0 16px',
            borderRadius: 999,
            border: '1px solid rgba(255,255,255,0.35)',
            color: '#ffffff',
            fontSize: 14,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
          }}>
            v2.0
          </span>
          <button
            onClick={goStudio}
            style={{
              height: 40,
              padding: '0 18px 0 12px',
              borderRadius: 999,
              border: '1.5px solid #ffffff',
              background: 'transparent',
              color: '#ffffff',
              fontSize: 14.5,
              fontWeight: 500,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 10,
              cursor: 'pointer',
            }}
          >
            <span style={{
              width: 23,
              height: 23,
              borderRadius: '50%',
              background: '#ffffff',
              color: '#141123',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              <ArrowIcon color="#141123" size={12} />
            </span>
            {user ? 'Open Studio' : "Let's Build"}
          </button>
        </div>

        {/* Bottom-Left Mode Notch */}
        <div className="nw-tab-bl" role="group" aria-label="0-Token Visual Mode">
          <span style={{ fontSize: 16, color: '#c8c6d6', marginRight: 4 }}>0-Token mode</span>
          <button
            aria-pressed={visualModeOn}
            onClick={() => setVisualModeOn(true)}
            style={{
              height: 32,
              padding: '0 14px',
              borderRadius: 999,
              border: visualModeOn ? '1px solid #a9a5f3' : '1px solid rgba(255,255,255,0.5)',
              background: visualModeOn ? '#a9a5f3' : 'transparent',
              color: visualModeOn ? '#141123' : '#ffffff',
              fontSize: 14.5,
              fontWeight: 500,
              cursor: 'pointer',
              transition: 'all 0.3s',
            }}
          >
            On
          </button>
          <button
            aria-pressed={!visualModeOn}
            onClick={() => setVisualModeOn(false)}
            style={{
              height: 32,
              padding: '0 14px',
              borderRadius: 999,
              border: !visualModeOn ? '1px solid #a9a5f3' : '1px solid rgba(255,255,255,0.5)',
              background: !visualModeOn ? '#a9a5f3' : 'transparent',
              color: !visualModeOn ? '#141123' : '#ffffff',
              fontSize: 14.5,
              fontWeight: 500,
              cursor: 'pointer',
              transition: 'all 0.3s',
            }}
          >
            Off
          </button>
        </div>

        {/* PALE GREY STAGE */}
        <div className="nw-stage">
          {/* Left: Velvet & Ceramic Sculpture */}
          <div className="nw-sculpture" aria-hidden="true">
            <div
              className="nw-velvet"
              style={{
                animationPlayState: visualModeOn ? 'running' : 'paused',
              }}
            />
            <div
              className="nw-velvet-2"
              style={{
                animationPlayState: visualModeOn ? 'running' : 'paused',
              }}
            />
            <div className="nw-shield" style={{ transform: visualModeOn ? 'translateY(-4px)' : 'none' }}>
              <svg width="46" height="46" viewBox="0 0 24 24" fill="none">
                <path d="M12 1.5c.6 5.6 4.9 9.9 10.5 10.5-5.6.6-9.9 4.9-10.5 10.5C11.4 16.9 7.1 12.6 1.5 12 7.1 11.4 11.4 7.1 12 1.5z" fill="#141123" />
              </svg>
              <span style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.16em', textTransform: 'uppercase', color: '#5d5b66' }}>
                {visualModeOn ? '0-Tok Active' : 'Paused'}
              </span>
            </div>
          </div>

          {/* Right: Copy Block */}
          <div style={{ position: 'relative', zIndex: 3, maxWidth: 600 }}>
            <h1
              aria-label="Calm Creation for Busy Teams."
              style={{
                fontSize: 'clamp(40px, 4.9vw, 72px)',
                fontWeight: 400,
                lineHeight: 1.12,
                letterSpacing: '-0.05em',
                color: '#141123',
                margin: 0,
              }}
            >
              <span style={{ display: 'block' }}>Calm Creation</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'nowrap' }}>
                {/* 3-Slab Isometric Layers Icon */}
                <svg width="56" height="60" viewBox="0 0 75 80" fill="none" style={{ flexShrink: 0, marginTop: 4 }} aria-hidden="true">
                  <defs>
                    <linearGradient id="slab1" x1="2" y1="44" x2="73" y2="72" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#fbf3b8" />
                      <stop offset="100%" stopColor="#efdc84" />
                    </linearGradient>
                    <linearGradient id="slab2" x1="2" y1="28" x2="73" y2="56" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#8c87ec" />
                      <stop offset="100%" stopColor="#6b66d4" />
                    </linearGradient>
                    <linearGradient id="slab3" x1="2" y1="8" x2="73" y2="36" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#c4c1fb" />
                      <stop offset="100%" stopColor="#9e99f0" />
                    </linearGradient>
                  </defs>
                  <polygon points="37.5,44 73,58 37.5,72 2,58" fill="url(#slab1)" />
                  <polygon points="37.5,28 73,42 37.5,56 2,42" fill="url(#slab2)" />
                  <polygon points="37.5,8 73,22 37.5,36 2,22" fill="url(#slab3)" />
                </svg>
                <span>for Busy Teams.</span>
              </span>
            </h1>

            <button
              onClick={goStudio}
              style={{
                marginTop: 52,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 14,
                background: 'none',
                border: 'none',
                padding: 0,
                fontSize: 18,
                fontWeight: 500,
                color: '#141123',
                cursor: 'pointer',
              }}
            >
              <span style={{
                width: 28,
                height: 28,
                borderRadius: '50%',
                background: '#141123',
                color: '#ffffff',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}>
                <ArrowIcon color="#ffffff" size={13} />
              </span>
              <span>{user ? 'Open Workspace' : 'Start Building'}</span>
              <span style={{ width: 180, height: 1, background: 'rgba(20,17,35,0.22)', marginLeft: 12 }} />
            </button>

            <div style={{ width: 'min(455px, 100%)', height: 1, background: 'rgba(20,17,35,0.42)', marginTop: 14 }} />

            <p style={{
              marginTop: 18,
              maxWidth: 428,
              fontSize: 19,
              lineHeight: 1.42,
              letterSpacing: '-0.01em',
              color: '#5d5b66',
            }}>
              SimplyUI helps modern teams go from plain English to sandboxed React &amp; HTML apps with zero-token visual control.
            </p>
          </div>
        </div>
      </header>

      {/* SECTION 2: BUILT FOR SPEED + MARQUEE */}
      <section id="partners" className="nw-panel">
        <h2 style={{
          fontSize: 'clamp(36px, 5vw, 76px)',
          fontWeight: 400,
          lineHeight: 1.12,
          letterSpacing: '-0.04em',
          margin: 0,
        }}>
          Built for Speed
        </h2>
        <div style={{ height: 1, background: 'rgba(255,255,255,0.26)', margin: '22px 0 26px' }} />
        <p style={{
          maxWidth: 548,
          fontSize: 20,
          lineHeight: 1.38,
          letterSpacing: '-0.01em',
          color: '#b7b5c6',
          margin: 0,
        }}>
          We pair deterministic visual editing with isolated browser sandboxes so teams build stronger, cleaner interfaces without wasting tokens on micro-edits.
        </p>
        <Link
          href="/community"
          style={{
            marginTop: 34,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 14,
            fontSize: 20,
            color: '#ffffff',
            textDecoration: 'none',
          }}
        >
          <span style={{
            width: 30,
            height: 30,
            borderRadius: '50%',
            background: '#ffffff',
            color: '#141123',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            <ArrowIcon color="#141123" size={14} />
          </span>
          Explore Community
        </Link>

        <div className="nw-marquee-wrap">
          <div className="nw-marquee-track">
            {[...STACK_PARTNERS, ...STACK_PARTNERS, ...STACK_PARTNERS, ...STACK_PARTNERS].map((p, idx) => (
              <div key={idx} className="nw-partner-card" aria-hidden={idx >= STACK_PARTNERS.length}>
                {p.icon}
                <span>{p.name}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 3: SERVICES (BUTTER HOVER CARDS) */}
      <section id="services" className="nw-panel" style={{ marginBottom: 0 }}>
        <h2 style={{
          fontSize: 'clamp(34px, 4.8vw, 74px)',
          fontWeight: 400,
          lineHeight: 1.12,
          letterSpacing: '-0.04em',
          margin: 0,
        }}>
          How can SimplyUI help?
        </h2>
        <div style={{ width: 'min(548px, 100%)', height: 1, background: 'rgba(255,255,255,0.26)', margin: '22px 0 26px' }} />
        <p style={{
          maxWidth: 548,
          fontSize: 20,
          lineHeight: 1.38,
          letterSpacing: '-0.01em',
          color: '#b7b5c6',
          margin: 0,
        }}>
          From plain-English generation to 0-token visual edits, we give you the control to ship interfaces fast, remix community work, and own every line of code.
        </p>
        <button
          onClick={goStudio}
          style={{
            marginTop: 30,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 12,
            background: 'none',
            border: 'none',
            padding: 0,
            fontSize: 20,
            color: '#ffffff',
            cursor: 'pointer',
          }}
        >
          <span style={{
            width: 28,
            height: 28,
            borderRadius: '50%',
            background: '#ffffff',
            color: '#141123',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            <ArrowIcon color="#141123" size={13} />
          </span>
          {user ? 'Open Studio' : 'Get Started'}
        </button>

        <div className="nw-cards-grid">
          {SERVICES.map((svc, idx) => {
            const isOn = activeCard === idx
            return (
              <article
                key={svc.num}
                tabIndex={0}
                className={`nw-card ${isOn ? 'is-on' : ''}`}
                onClick={() => setActiveCard(isOn ? null : idx)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    setActiveCard(isOn ? null : idx)
                  }
                }}
              >
                {/* Dark Resting Face */}
                <div className="nw-face nw-face-dark">
                  <div className="nw-num-tab" style={{ borderRight: '1px solid rgba(196,193,255,0.5)', borderBottom: '1px solid rgba(196,193,255,0.5)', color: '#a9a5f3' }}>
                    {svc.num}
                  </div>
                  <div style={{ marginTop: 44 }}>{svc.icon}</div>
                  <div>
                    <h3 style={{ fontSize: 26, fontWeight: 500, letterSpacing: '-0.04em', lineHeight: 1.18, margin: '0 0 18px', whiteSpace: 'pre-line' }}>
                      {svc.title}
                    </h3>
                    <span
                      onClick={(e) => { e.stopPropagation(); goStudio() }}
                      style={{ display: 'inline-flex', alignItems: 'center', gap: 10, color: '#a9a5f3', fontSize: 18, fontWeight: 500 }}
                    >
                      <span style={{
                        width: 24, height: 24, borderRadius: '50%', background: '#a9a5f3',
                        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                      }}>
                        <ArrowIcon color="#100c20" size={12} />
                      </span>
                      Learn more
                    </span>
                  </div>
                </div>

                {/* Butter Hover Face */}
                <div className="nw-face nw-face-butter" aria-hidden={!isOn}>
                  <div className="nw-num-tab" style={{ borderRight: '1px solid rgba(20,17,35,0.75)', borderBottom: '1px solid rgba(20,17,35,0.75)', color: '#141123' }}>
                    {svc.num}
                  </div>
                  <div style={{ marginTop: 44, filter: 'contrast(1.15)' }}>{svc.icon}</div>
                  <div>
                    <h3 style={{ fontSize: 26, fontWeight: 500, letterSpacing: '-0.04em', lineHeight: 1.18, margin: '0 0 10px', whiteSpace: 'pre-line' }}>
                      {svc.title}
                    </h3>
                    <p style={{ fontSize: 15, lineHeight: 1.45, color: '#141123', margin: '0 auto 16px', maxWidth: 280 }}>
                      {svc.desc}
                    </p>
                    <span
                      onClick={(e) => { e.stopPropagation(); goStudio() }}
                      style={{ display: 'inline-flex', alignItems: 'center', gap: 10, color: '#141123', fontSize: 18, fontWeight: 500 }}
                    >
                      <span style={{
                        width: 24, height: 24, borderRadius: '50%', background: '#141123',
                        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                      }}>
                        <ArrowIcon color="#f8ec9e" size={12} />
                      </span>
                      Open Studio
                    </span>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      </section>
    </div>
  )
}
