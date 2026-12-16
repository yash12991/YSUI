'use client'

import React, { useId } from 'react'

type LogoSize = 'sm' | 'md' | 'lg'

interface LogoProps {
  size?: LogoSize
  showText?: boolean
  iconOnly?: boolean
}

const SIZES: Record<LogoSize, { box: number; font: string; gap: number }> = {
  sm: { box: 26, font: '0.95rem', gap: 8 },
  md: { box: 32, font: '1.08rem', gap: 10 },
  lg: { box: 38, font: '1.2rem', gap: 11 },
}

export function LogoMark({ size = 32 }: { size?: number }) {
  const uid = useId().replace(/:/g, '')
  const bgId = `simplyui-bg-${uid}`
  const accentId = `simplyui-accent-${uid}`
  const glowId = `simplyui-glow-${uid}`

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      style={{ flexShrink: 0, display: 'block' }}
    >
      <defs>
        <linearGradient id={bgId} x1="4" y1="4" x2="36" y2="36" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#2A211B" />
          <stop offset="100%" stopColor="#15120F" />
        </linearGradient>
        <linearGradient id={accentId} x1="9" y1="9" x2="31" y2="31" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E5A98A" />
          <stop offset="50%" stopColor="#C07A58" />
          <stop offset="100%" stopColor="#A46243" />
        </linearGradient>
        <radialGradient id={glowId} cx="50%" cy="35%" r="55%">
          <stop offset="0%" stopColor="#C07A58" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#C07A58" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Outer obsidian squircle with subtle emerald rim */}
      <rect x="1.5" y="1.5" width="37" height="37" rx="10.5" fill={`url(#${bgId})`} />
      <rect x="1.5" y="1.5" width="37" height="37" rx="10.5" fill={`url(#${glowId})`} />
      <rect
        x="1.5"
        y="1.5"
        width="37"
        height="37"
        rx="10.5"
        stroke={`url(#${accentId})`}
        strokeOpacity="0.55"
        strokeWidth="1.25"
      />

      {/* Stylized geometric UI layers forming an S-ribbon */}
      <path
        d="M12.5 14.2C12.5 12.4327 13.9327 11 15.7 11H25.5C26.3284 11 27 11.6716 27 12.5C27 13.3284 26.3284 14 25.5 14H16.5C15.9477 14 15.5 14.4477 15.5 15V16.5C15.5 17.0523 15.9477 17.5 16.5 17.5H23.8C25.5673 17.5 27 18.9327 27 20.7V25.8C27 27.5673 25.5673 29 23.8 29H14.5C13.6716 29 13 28.3284 13 27.5C13 26.6716 13.6716 26 14.5 26H23C23.5523 26 24 25.5523 24 25V21.5C24 20.9477 23.5523 20.5 23 20.5H15.7C13.9327 20.5 12.5 19.0673 12.5 17.3V14.2Z"
        fill={`url(#${accentId})`}
      />

      {/* Precision UI node / AI spark accent */}
      <circle cx="29.5" cy="11.5" r="2.2" fill="#E5A98A" />
      <circle cx="10.5" cy="28.5" r="1.6" fill="#C07A58" fillOpacity="0.75" />
    </svg>
  )
}

export function Logo({ size = 'md', showText = true, iconOnly = false }: LogoProps) {
  const { box, font, gap } = SIZES[size]

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap,
        fontWeight: 700,
        fontSize: font,
        letterSpacing: '-0.03em',
        lineHeight: 1,
        userSelect: 'none',
      }}
    >
      <LogoMark size={box} />
      {!iconOnly && showText && (
        <span style={{ display: 'inline-flex', alignItems: 'baseline' }}>
          <span style={{ color: '#F2EEE8' }}>Simply</span>
          <span
            style={{
              background: 'linear-gradient(135deg, #E5A98A 0%, #C07A58 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              fontWeight: 800,
            }}
          >
            UI
          </span>
        </span>
      )}
    </span>
  )
}
