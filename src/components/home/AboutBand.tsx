import './AboutBand.css'

function MissionShieldIcon() {
  return (
    <svg width="40" height="40" viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <rect width="40" height="40" rx="12" fill="#E0F2FE" />
      <path
        d="M20 8L10 12.2V19.6C10 25.8 14.3 31.1 20 32.8C25.7 31.1 30 25.8 30 19.6V12.2L20 8Z"
        fill="#0284C7"
      />
      <path
        d="M20 14.5V24.5M15 19.5H25"
        stroke="#FFFFFF"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  )
}

function VisionBadgeIcon() {
  return (
    <svg width="40" height="40" viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <rect width="40" height="40" rx="12" fill="#FFEDD5" />
      <path
        d="M20 9.5L22.9 15.4L29.4 16.3L24.7 20.9L25.8 27.4L20 24.3L14.2 27.4L15.3 20.9L10.6 16.3L17.1 15.4L20 9.5Z"
        fill="#F97316"
      />
      <circle cx="20" cy="19.5" r="2.2" fill="#FFFFFF" />
    </svg>
  )
}

export function AboutBand() {
  return (
    <section
      id="sobre-pharma-wasi"
      className="about-band"
      aria-labelledby="about-band-heading"
    >
      <div className="container about-band__inner">
        <div className="about-band__intro">
          <span className="about-band__eyebrow">
            Nuestro compromiso con Sacaba y Cochabamba
          </span>
          <h2 id="about-band-heading" className="about-band__title">
            Sobre Pharma-Wasi
          </h2>
        </div>

        <div className="about-band__cards">
          <article className="about-card">
            <span className="about-card__icon">
              <MissionShieldIcon />
            </span>
            <div className="about-card__copy">
              <h3 className="about-card__title">Nuestra Misión</h3>
              <p className="about-card__text">
                Brindar medicamentos seguros, productos de cuidado personal y
                orientación farmacéutica profesional para las familias de Sacaba
                y Cochabamba.
              </p>
            </div>
          </article>

          <article className="about-card">
            <span className="about-card__icon">
              <VisionBadgeIcon />
            </span>
            <div className="about-card__copy">
              <h3 className="about-card__title">Nuestra Visión</h3>
              <p className="about-card__text">
                Ser la farmacia de referencia en Sacaba y Cochabamba por nuestra
                calidez, ética profesional y compromiso con la salud familiar.
              </p>
            </div>
          </article>
        </div>
      </div>
    </section>
  )
}
