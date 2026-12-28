import { APP_CONFIG } from '@/config/app.config'
import './BrandLogo.css'

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg'
  showSlogan?: boolean
}

export function BrandLogo({ size = 'md', showSlogan = false }: BrandLogoProps) {
  return (
    <span className={`brand-logo brand-logo--${size}`}>
      <img
        src="/images/logo-pharma-wasi.jpg"
        alt={APP_CONFIG.name}
        className="brand-logo__img"
        width={220}
        height={66}
      />
      {showSlogan && (
        <span className="brand-logo__slogan">{APP_CONFIG.slogan}</span>
      )}
    </span>
  )
}
