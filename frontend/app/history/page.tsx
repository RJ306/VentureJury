'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

interface ReportSummary {
  id: string
  idea: string
  viability_score: number
  created_at: string
}

function getVerdict(score: number) {
  if (score >= 9) return { label: 'STRONG GO', color: '#6C9FE8', bg: 'rgba(108,159,232,0.1)', border: 'rgba(108,159,232,0.25)' }
  if (score >= 7) return { label: 'GO', color: '#3DBA72', bg: 'rgba(61,186,114,0.1)', border: 'rgba(61,186,114,0.25)' }
  if (score >= 5) return { label: 'CONDITIONAL GO', color: '#E8A43A', bg: 'rgba(232,164,58,0.1)', border: 'rgba(232,164,58,0.25)' }
  return { label: 'NO GO', color: '#E05555', bg: 'rgba(224,85,85,0.1)', border: 'rgba(224,85,85,0.25)' }
}

export default function HistoryPage() {
  const [reports, setReports] = useState<ReportSummary[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const router = useRouter()

  useEffect(() => {
    fetch(`${API_URL}/reports`)
      .then(r => r.json())
      .then(data => { setReports(data); setLoading(false) })
      .catch(() => { setError('Could not connect to backend. Is the server running?'); setLoading(false) })
  }, [])

  return (
    <div style={{ paddingTop: '40px', paddingBottom: '60px' }}>
      {/* Header */}
      <div style={{ borderBottom: '1px solid #1C1C26', paddingBottom: '20px', marginBottom: '32px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div>
          <div style={{ fontSize: '9px', letterSpacing: '0.12em', textTransform: 'uppercase', color: '#333340', marginBottom: '8px' }}>Report Archive</div>
          <h1 style={{ fontSize: '24px', fontWeight: '500', color: '#F5F2EC', letterSpacing: '-0.3px' }}>Analysis History</h1>
        </div>
        <button onClick={() => router.push('/')} style={{
          background: '#E8A43A', color: '#111118', border: 'none',
          padding: '10px 22px', fontSize: '11px', letterSpacing: '0.1em',
          textTransform: 'uppercase', fontWeight: '500', cursor: 'pointer',
          fontFamily: 'inherit', borderRadius: '4px',
        }}>New Analysis</button>
      </div>

      {loading && (
        <div style={{ textAlign: 'center', padding: '60px', color: '#4A4A5A', fontSize: '13px' }}>
          <div style={{ width: '22px', height: '22px', border: '2px solid #1C1C26', borderTopColor: '#E8A43A', borderRadius: '50%', margin: '0 auto 14px', animation: 'spin 0.8s linear infinite' }} />
          Loading archive...
        </div>
      )}

      {error && (
        <div style={{ background: 'rgba(224,85,85,0.1)', border: '1px solid rgba(224,85,85,0.3)', padding: '12px 16px', fontSize: '13px', color: '#E05555', borderRadius: '4px' }}>{error}</div>
      )}

      {!loading && !error && reports.length === 0 && (
        <div style={{ border: '1px solid #1C1C26', padding: '60px', textAlign: 'center', borderRadius: '6px', background: '#0C0C14' }}>
          <div style={{ fontSize: '18px', fontWeight: '500', color: '#4A4A5A', marginBottom: '8px' }}>No analyses on record</div>
          <p style={{ fontSize: '13px', color: '#2A2A38', marginBottom: '24px' }}>Submit your first startup idea to begin building your archive.</p>
          <button onClick={() => router.push('/')} style={{
            background: '#E8A43A', color: '#111118', border: 'none',
            padding: '10px 24px', fontSize: '11px', letterSpacing: '0.1em',
            textTransform: 'uppercase', cursor: 'pointer', fontFamily: 'inherit',
            fontWeight: '500', borderRadius: '4px',
          }}>Begin Analysis</button>
        </div>
      )}

      {reports.length > 0 && (
        <div style={{ border: '1px solid #1C1C26', borderRadius: '6px', overflow: 'hidden' }}>
          {/* Table header */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 80px 140px 90px', gap: '16px', padding: '10px 20px', background: '#0C0C14', borderBottom: '1px solid #1C1C26' }}>
            {['Startup Concept', 'Score', 'Verdict', 'Date'].map(h => (
              <div key={h} style={{ fontSize: '9px', letterSpacing: '0.12em', textTransform: 'uppercase', color: '#333340' }}>{h}</div>
            ))}
          </div>
          {reports.map((r, i) => {
            const v = getVerdict(r.viability_score)
            return (
              <div
                key={r.id}
                onClick={() => router.push(`/report/${r.id}`)}
                style={{
                  display: 'grid', gridTemplateColumns: '1fr 80px 140px 90px',
                  gap: '16px', padding: '16px 20px', cursor: 'pointer',
                  borderBottom: i < reports.length - 1 ? '1px solid #1C1C26' : 'none',
                  transition: 'background 0.15s',
                }}
                onMouseOver={e => (e.currentTarget.style.background = '#0C0C14')}
                onMouseOut={e => (e.currentTarget.style.background = 'transparent')}
              >
                <div style={{ fontSize: '13px', color: '#8A8A9A', lineHeight: '1.5', overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                  {r.idea}
                </div>
                <div style={{ fontSize: '22px', fontWeight: '500', color: v.color }}>{r.viability_score}</div>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <span style={{
                    fontSize: '9px', letterSpacing: '0.08em', fontWeight: '500',
                    color: v.color, background: v.bg, border: `1px solid ${v.border}`,
                    padding: '3px 8px', textTransform: 'uppercase', borderRadius: '3px',
                  }}>
                    {v.label}
                  </span>
                </div>
                <div style={{ fontSize: '11px', color: '#333340', fontFamily: 'monospace', display: 'flex', alignItems: 'center' }}>
                  {new Date(r.created_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: '2-digit' })}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
