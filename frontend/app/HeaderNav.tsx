'use client'

export default function HeaderNav() {
  return (
    <header style={{ background: '#111118', borderBottom: '1px solid #1C1C26' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 32px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', height: '54px' }}>
          <a href="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span style={{ fontSize: '16px', fontWeight: '500', color: '#F5F2EC', letterSpacing: '-0.3px' }}>
              VentureJury
            </span>
            <span style={{
              fontSize: '9px', letterSpacing: '0.14em', textTransform: 'uppercase',
              color: '#E8A43A', background: 'rgba(232,164,58,0.1)',
              padding: '3px 8px', borderRadius: '3px', border: '1px solid rgba(232,164,58,0.2)',
            }}>
              Intelligence Platform
            </span>
          </a>
          <nav style={{ display: 'flex', gap: '6px' }}>
            {[['/', 'New Analysis'], ['/history', 'Archive']].map(([href, label]) => (
              <a key={href} href={href} style={{
                fontSize: '12px', color: '#4A4A5A', textDecoration: 'none',
                padding: '6px 14px', borderRadius: '4px', transition: 'all 0.15s',
              }}
                onMouseOver={e => { e.currentTarget.style.color = '#F5F2EC'; e.currentTarget.style.background = '#1C1C26' }}
                onMouseOut={e => { e.currentTarget.style.color = '#4A4A5A'; e.currentTarget.style.background = 'transparent' }}
              >{label}</a>
            ))}
          </nav>
        </div>
      </div>
    </header>
  )
}
