'use client'
import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

const SECTIONS = [
  { key: 'market_report', label: 'Market Analysis', id: '01' },
  { key: 'financial_report', label: 'Financial Analysis', id: '02' },
  { key: 'strategy_report', label: 'Strategic Analysis', id: '03' },
  { key: 'debate_report', label: 'Debate Findings', id: '04' },
  { key: 'fact_check_report', label: 'Fact Check', id: '05' },
  { key: 'final_report', label: 'Final Verdict', id: '06' },
]

function getVerdict(score: number) {
  if (score >= 9) return { label: 'STRONG GO', color: '#6C9FE8', bg: 'rgba(108,159,232,0.1)', border: 'rgba(108,159,232,0.3)' }
  if (score >= 7) return { label: 'GO', color: '#3DBA72', bg: 'rgba(61,186,114,0.1)', border: 'rgba(61,186,114,0.3)' }
  if (score >= 5) return { label: 'CONDITIONAL GO', color: '#E8A43A', bg: 'rgba(232,164,58,0.1)', border: 'rgba(232,164,58,0.3)' }
  return { label: 'NO GO', color: '#E05555', bg: 'rgba(224,85,85,0.1)', border: 'rgba(224,85,85,0.3)' }
}

function cleanMarkdown(text: string): string {
  return text
    .replace(/\*\*\*(.+?)\*\*\*/g, '$1')
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/\*(.+?)\*/g, '$1')
}

export default function ReportPage() {
  const { id } = useParams()
  const router = useRouter()
  const [report, setReport] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [activeSection, setActiveSection] = useState('final_report')

  useEffect(() => {
    if (!id) return
    fetch(`${API_URL}/reports/${id}`)
      .then(r => { if (!r.ok) throw new Error('Not found'); return r.json() })
      .then(data => { setReport(data); setLoading(false) })
      .catch(() => { setError('Report not found.'); setLoading(false) })
  }, [id])

  const handleExport = () => {
    if (!report) return
    const verdict = getVerdict(report.viability_score)
    const content = SECTIONS.map(s => `
      <div style="margin-bottom:40px">
        <div style="font-size:10px;letter-spacing:.1em;text-transform:uppercase;color:#4A4A5A;margin-bottom:4px">${s.id} — Analysis Report</div>
        <h2 style="font-family:system-ui,sans-serif;font-size:18px;color:#F5F2EC;margin-bottom:16px;padding-bottom:8px;border-bottom:1px solid #1C1C26">${s.label}</h2>
        <div style="font-size:13px;color:#8A8A9A;line-height:1.75">${(report[s.key] || '').replace(/\n/g, '<br/>').replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')}</div>
      </div>`).join('<hr style="border:none;border-top:1px solid #1C1C26;margin:32px 0"/>')

    const html = `<!DOCTYPE html>
<html><head><meta charset="UTF-8"><title>VentureJury Report</title>
<style>
  body{font-family:system-ui,sans-serif;max-width:860px;margin:40px auto;padding:0 40px;background:#111118;color:#F5F2EC}
  .header{border-bottom:1px solid #1C1C26;padding-bottom:20px;margin-bottom:32px}
  .masthead{font-size:28px;font-weight:500;letter-spacing:-.3px;color:#F5F2EC}
  .subhead{font-size:10px;letter-spacing:.12em;text-transform:uppercase;color:#333340;margin-top:6px}
  .idea-box{border-left:2px solid rgba(232,164,58,0.4);padding:12px 16px;background:rgba(232,164,58,0.05);margin:20px 0;font-size:13px;font-style:italic;color:#8A8A9A;border-radius:0 4px 4px 0}
  .score-section{display:flex;align-items:center;gap:24px;padding:20px 24px;background:${verdict.bg};border:1px solid ${verdict.border};margin:24px 0;border-radius:6px}
  .score-num{font-size:52px;font-weight:500;color:${verdict.color};line-height:1}
  .verdict-label{font-size:12px;font-weight:500;letter-spacing:.1em;text-transform:uppercase;color:${verdict.color}}
  table{width:100%;border-collapse:collapse;margin:16px 0;font-size:12px}
  th{background:#0C0C14;color:#4A4A5A;padding:8px 12px;text-align:left;font-weight:500;font-size:10px;text-transform:uppercase;letter-spacing:.08em;border-bottom:1px solid #1C1C26}
  td{padding:8px 12px;border-bottom:1px solid #1C1C26;color:#8A8A9A;vertical-align:top}
  .footer{border-top:1px solid #1C1C26;margin-top:48px;padding-top:16px;font-size:10px;color:#333340;letter-spacing:.06em;text-align:center}
</style></head>
<body>
  <div class="header">
    <div class="masthead">VentureJury</div>
    <div class="subhead">Investment Intelligence Platform — Business Analysis Report</div>
  </div>
  <div class="idea-box">"${report.idea}"</div>
  <div class="score-section">
    <div class="score-num">${report.viability_score}</div>
    <div><div style="font-size:10px;color:${verdict.color};opacity:.6;margin-bottom:4px">VIABILITY SCORE / 10</div>
    <div class="verdict-label">${verdict.label}</div></div>
  </div>
  ${content}
  <div class="footer">VENTUREJURY INTELLIGENCE · GENERATED ${new Date(report.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }).toUpperCase()} · FOR INFORMATIONAL PURPOSES ONLY</div>
</body></html>`

    const blob = new Blob([html], { type: 'text/html' })
    const url = URL.createObjectURL(blob)
    const w = window.open(url, '_blank')
    if (w) setTimeout(() => { w.print(); URL.revokeObjectURL(url) }, 600)
  }

  if (loading) return (
    <div style={{ padding: '80px', textAlign: 'center', color: '#4A4A5A', fontSize: '13px' }}>
      <div style={{ width: '22px', height: '22px', border: '2px solid #1C1C26', borderTopColor: '#E8A43A', borderRadius: '50%', margin: '0 auto 14px', animation: 'spin 0.8s linear infinite' }} />
      Loading report...
    </div>
  )
  if (error) return <div style={{ padding: '80px', textAlign: 'center', color: '#E05555', fontSize: '13px' }}>{error}</div>

  const verdict = getVerdict(report.viability_score)

  return (
    <div style={{ paddingTop: '40px', paddingBottom: '60px' }}>
      {/* Header */}
      <div style={{ borderBottom: '1px solid #1C1C26', paddingBottom: '20px', marginBottom: '28px' }}>
        <button onClick={() => router.push('/history')} style={{
          background: 'none', border: 'none', fontSize: '11px', color: '#4A4A5A',
          letterSpacing: '0.06em', textTransform: 'uppercase', cursor: 'pointer',
          marginBottom: '14px', fontFamily: 'inherit', padding: 0, transition: 'color 0.15s',
        }}
          onMouseOver={e => e.currentTarget.style.color = '#E8A43A'}
          onMouseOut={e => e.currentTarget.style.color = '#4A4A5A'}
        >← Report Archive</button>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <div style={{ fontSize: '9px', letterSpacing: '0.12em', textTransform: 'uppercase', color: '#333340', marginBottom: '8px' }}>Investment Analysis Report</div>
            <h1 style={{ fontSize: '22px', fontWeight: '500', color: '#F5F2EC', maxWidth: '640px', lineHeight: '1.3', letterSpacing: '-0.3px' }}>
              {report.idea.length > 80 ? report.idea.slice(0, 80) + '...' : report.idea}
            </h1>
          </div>
          <button onClick={handleExport} style={{
            background: 'none', border: '1px solid #1C1C26', padding: '8px 20px',
            fontSize: '11px', letterSpacing: '0.08em', textTransform: 'uppercase',
            fontWeight: '500', cursor: 'pointer', fontFamily: 'inherit',
            color: '#4A4A5A', flexShrink: 0, marginLeft: '24px', borderRadius: '4px',
            transition: 'all 0.15s',
          }}
            onMouseOver={e => { e.currentTarget.style.borderColor = 'rgba(232,164,58,0.4)'; e.currentTarget.style.color = '#E8A43A' }}
            onMouseOut={e => { e.currentTarget.style.borderColor = '#1C1C26'; e.currentTarget.style.color = '#4A4A5A' }}
          >Export PDF</button>
        </div>
      </div>

      {/* Score strip */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '28px', padding: '20px 24px', background: verdict.bg, border: `1px solid ${verdict.border}`, marginBottom: '28px', borderRadius: '6px' }}>
        <div>
          <div style={{ fontSize: '9px', letterSpacing: '0.12em', textTransform: 'uppercase', color: verdict.color, opacity: 0.6, marginBottom: '4px' }}>Viability Score</div>
          <div style={{ fontSize: '48px', fontWeight: '500', color: verdict.color, lineHeight: 1 }}>{report.viability_score}<span style={{ fontSize: '16px', fontWeight: '400', opacity: 0.4 }}>/10</span></div>
        </div>
        <div style={{ width: '1px', height: '44px', background: verdict.color, opacity: 0.2 }} />
        <div>
          <div style={{ fontSize: '13px', fontWeight: '500', letterSpacing: '0.1em', textTransform: 'uppercase', color: verdict.color }}>{verdict.label}</div>
          <div style={{ fontSize: '11px', color: verdict.color, opacity: 0.5, marginTop: '4px', fontFamily: 'monospace' }}>
            {new Date(report.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '190px 1fr', gap: '24px' }}>
        {/* Section nav */}
        <div style={{ border: '1px solid #1C1C26', borderRadius: '6px', overflow: 'hidden', alignSelf: 'start', position: 'sticky', top: '20px' }}>
          {SECTIONS.map((s, i) => (
            <div
              key={s.key}
              onClick={() => setActiveSection(s.key)}
              style={{
                display: 'flex', gap: '10px', padding: '10px 14px', cursor: 'pointer',
                borderBottom: i < SECTIONS.length - 1 ? '1px solid #1C1C26' : 'none',
                background: activeSection === s.key ? '#1C1C2E' : 'transparent',
                transition: 'background 0.15s',
              }}
              onMouseOver={e => { if (activeSection !== s.key) e.currentTarget.style.background = '#0C0C14' }}
              onMouseOut={e => { if (activeSection !== s.key) e.currentTarget.style.background = 'transparent' }}
            >
              <span style={{ fontSize: '10px', color: activeSection === s.key ? '#E8A43A' : '#2A2A38', flexShrink: 0, marginTop: '1px', fontFamily: 'monospace' }}>{s.id}</span>
              <span style={{ fontSize: '12px', fontWeight: '500', color: activeSection === s.key ? '#F5F2EC' : '#4A4A5A' }}>{s.label}</span>
            </div>
          ))}
        </div>

        {/* Report content */}
        <div>
          {SECTIONS.map(s => s.key === activeSection && (
            <div key={s.key}>
              <div style={{ borderBottom: '1px solid #1C1C26', paddingBottom: '14px', marginBottom: '24px' }}>
                <div style={{ fontSize: '9px', letterSpacing: '0.12em', textTransform: 'uppercase', color: '#333340', marginBottom: '6px' }}>{s.id} — Analysis Report</div>
                <h2 style={{ fontSize: '20px', fontWeight: '500', color: '#F5F2EC', letterSpacing: '-0.3px' }}>{s.label}</h2>
              </div>
              <div className="report-prose">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {cleanMarkdown(report[s.key] || '_No content available_')}
                </ReactMarkdown>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
