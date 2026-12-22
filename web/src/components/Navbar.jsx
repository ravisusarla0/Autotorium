// SVG icon paths for the primary navigation links
const ICONS = {
  platforms: (
    <>
      <rect x="2.5" y="2.5" width="6" height="6" rx="1.2" />
      <rect x="11.5" y="2.5" width="6" height="6" rx="1.2" />
      <rect x="2.5" y="11.5" width="6" height="6" rx="1.2" />
      <rect x="11.5" y="11.5" width="6" height="6" rx="1.2" />
    </>
  ),
  configurator: (
    <>
      <path d="M3 6h7M14 6h7M3 12h3M10 12h11M3 18h11M18 18h3" />
      <circle cx="12" cy="6" r="2" />
      <circle cx="8" cy="12" r="2" />
      <circle cx="16" cy="18" r="2" />
    </>
  ),
  tickets: (
    <>
      <path d="M4 4.5h16a1 1 0 0 1 1 1v4a2.5 2.5 0 0 0 0 5v4a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-4a2.5 2.5 0 0 0 0-5v-4a1 1 0 0 1 1-1Z" />
      <path d="M9 8.5h6M9 12h6M9 15.5h3.5" />
    </>
  ),
  saved: (
    <>
      <path d="M6 3.5h12a1 1 0 0 1 1 1V21l-7-4.2L5 21V4.5a1 1 0 0 1 1-1Z" />
      <path d="M9.5 8.5h5" />
    </>
  ),
  sfxOn: (
    <>
      <path d="M4 9.5h3.6L12 5.6v12.8L7.6 14.5H4z" />
      <path d="M15.6 8.6a4.6 4.6 0 0 1 0 6.8M18.4 5.8a8.2 8.2 0 0 1 0 12.4" />
    </>
  ),
  sfxOff: (
    <>
      <path d="M4 9.5h3.6L12 5.6v12.8L7.6 14.5H4z" />
      <path d="M16 9.6l4.4 4.8M20.4 9.6L16 14.4" />
    </>
  ),
}

// Reusable wrapper for rendering consistent 16x16 navigation icons
function NavIcon({ name }) {
  return (
    <svg
      className="nav-icon"
      viewBox="0 0 24 24"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {ICONS[name]}
    </svg>
  )
}

export default function Navbar({
  savedCount,
  ticketCount,
  technicianMode,
  onToggleTechnician,
  onNavigate,
  onOpenSaved,
  sfxMuted = false,
  onToggleSfx,
}) {
  return (
    <header className="nav">
      <div className="nav-inner">
        {/* Brand logo button scrolls back to top */}
        <button className="brand" type="button" onClick={() => onNavigate('top')} aria-label="Autotorium home">
          <span className="brand-bolt" aria-hidden="true">🔧</span>
          <span className="brand-word">AUTOTORIUM</span>
          <span className="brand-divider" aria-hidden="true">//</span>
          <span className="brand-sub">Tuning Bay</span>
        </button>

        <div className="nav-right">
          <nav className="nav-links" aria-label="Primary">
            {/* Hide customer builder links when Technician Mode is active */}
            {!technicianMode && (
              <>
                <button className="nav-link" type="button" onClick={() => onNavigate('platforms')} aria-label="Platforms">
                  <NavIcon name="platforms" />
                  <span className="nav-text">Platforms</span>
                </button>
                <button className="nav-link" type="button" onClick={() => onNavigate('configurator')} aria-label="Configurator">
                  <NavIcon name="configurator" />
                  <span className="nav-text">Configurator</span>
                </button>
              </>
            )}

            {/* Shop Tickets link with live work-order badge count */}
            <button
              className="nav-link nav-link--tickets"
              type="button"
              onClick={() => onNavigate(technicianMode ? 'top' : 'shop')}
              aria-label="Shop Tickets"
            >
              <NavIcon name="tickets" />
              <span className="nav-text">Shop Tickets</span>
              <span className={`nav-count${ticketCount > 0 ? ' is-active' : ''}`} aria-hidden="true">
                {ticketCount}
              </span>
            </button>

            {/* Saved Builds drawer button (visible in Customer Mode only) */}
            {!technicianMode && (
              <button className="nav-link nav-link--saved" type="button" onClick={onOpenSaved} aria-label="Saved Builds">
                <NavIcon name="saved" />
                <span className="nav-text">Saved Builds</span>
                <span className={`nav-count${savedCount > 0 ? ' is-active' : ''}`} aria-hidden="true">
                  {savedCount}
                </span>
              </button>
            )}
          </nav>

          {/* Mechanical + UI sound toggle, persisted in localStorage */}
          <button
            className={`nav-sfx${sfxMuted ? ' is-off' : ''}`}
            type="button"
            aria-pressed={!sfxMuted}
            onClick={onToggleSfx}
            aria-label={sfxMuted ? 'Enable sound effects' : 'Mute sound effects'}
            data-testid="sfx-toggle"
          >
            <NavIcon name={sfxMuted ? 'sfxOff' : 'sfxOn'} />
            <span className="nav-text">SFX</span>
            <span className="nav-sfx-state" aria-hidden="true">{sfxMuted ? 'OFF' : 'ON'}</span>
          </button>

          {/* Role-switcher toggle between Customer View (OFF) and Technician Bay Board (ON) */}
          <button
            className={`nav-toggle${technicianMode ? ' is-on' : ''}`}
            type="button"
            aria-pressed={technicianMode}
            onClick={onToggleTechnician}
            aria-label="Toggle technician view"
          >
            <span className="nav-toggle-led" aria-hidden="true" />
            <span className="nav-text">Technician</span>
            <span className="nav-toggle-state" aria-hidden="true">{technicianMode ? 'ON' : 'OFF'}</span>
          </button>

          {/* Live system status indicator */}
          <span className="nav-status" role="status">
            <span className="status-dot" aria-hidden="true" />
            System online
          </span>
        </div>
      </div>
    </header>
  )
}
