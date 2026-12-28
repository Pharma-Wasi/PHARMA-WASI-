import { APP_CONFIG } from '@/config/app.config'
import './BrandLogo.css'

interface BrandLogoProps {
  showSlogan?: boolean
  inverted?: boolean
  compact?: boolean
}

export function BrandLogo({
  showSlogan = false,
  inverted = false,
  compact = false,
}: BrandLogoProps) {
  return (
    <span
      className={`brand-logo ${inverted ? 'brand-logo--inverted' : ''} ${
        compact ? 'brand-logo--compact' : ''
      }`}
    >
      <svg
        className="brand-logo__mark"
        width="38"
        height="38"
        viewBox="0 0 48 48"
        fill="none"
        aria-hidden="true"
      >
        <rect
          width="48"
          height="48"
          rx="12"
          fill={inverted ? 'rgba(249, 247, 244, 0.14)' : 'var(--color-primary)'}
        />
        <path
          d="M10.5 22.8L24 11.5L37.5 22.8"
          stroke="#F9F7F4"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M15 20.5V34.5C15 35.6046 15.8954 36.5 17 36.5H31C32.1046 36.5 33 35.6046 33 34.5V20.5"
          stroke="#F9F7F4"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M24 22.5V31.5M19.5 27H28.5"
          stroke={inverted ? '#F5A582' : '#DD5E2D'}
          strokeWidth="3.2"
          strokeLinecap="round"
        />
      </svg>
      <span className="brand-logo__text">
        <span className="brand-logo__name">{APP_CONFIG.name}</span>
        {showSlogan && (
          <span className="brand-logo__slogan">{APP_CONFIG.slogan}</span>
        )}
      </span>
    </span>
  )
}
