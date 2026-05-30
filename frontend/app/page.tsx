'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'

const EXAMPLES = [
  { label: 'B2B SaaS', text: 'A B2B SaaS platform for Pakistani textile manufacturers that uses AI to predict fabric defects during production in real-time using computer vision, reducing waste by 30%. Charges $500/month per factory.' },
  { label: 'EdTech', text: 'An AI-powered platform that auto-generates personalized study plans for university students based on their syllabus and exam dates, charging $30/month per student.' },
  { label: 'Logistics', text: 'A hyperlocal grocery delivery app for tier-2 Pakistani cities, sourcing from local kiryana stores with 30-minute delivery, monetized via delivery fees and merchant commissions.' },
]

const PANEL = [
  { id: '01', title: 'Market Analyst', desc: 'TAM/SAM/SOM, competitive landscape, demand signals' },
  { id: '02', title: 'Financial Advisor', desc: 'Unit economics, LTV:CAC, path to profitability' },
  { id: '03', title: 'Strategist', desc: 'GTM, moat, execution risk, team requirements' },
  { id: '04', title: 'Debate Moderator', desc: 'Cross-examination, contradictions, blind spots' },
  { id: '05', title: 'Fact Checker', desc: 'Claim verification, market data validation' },
  { id: '06', title: 'Lead Partner', desc: 'Final verdict, viability score, action plan' },
]

const VERDICT_SCALE = [
  { range: '1 – 4', verdict: 'No Go', color: '#E05555', bg: 'rgba(224,85,85,0.1)', border: 'rgba(224,85,85,0.25)', desc: 'Fundamental flaws. Do not proceed.' },
  { range: '5 – 6', verdict: 'Conditional Go', color: '#E8A43A', bg: 'rgba(232,164,58,0.1)', border: 'rgba(232,164,58,0.25)', desc: 'Viable with significant changes.' },
  { range: '7 – 8', verdict: 'Go', color: '#3DBA72', bg: 'rgba(61,186,114,0.1)', border: 'rgba(61,186,114,0.25)', desc: 'Strong fundamentals. Proceed.' },
  { range: '9 – 10', verdict: 'Strong Go', color: '#6C9FE8', bg: 'rgba(108,159,232,0.1)', border: 'rgba(108,159,232,0.25)', desc: 'Exceptional opportunity.' },
]

export default function HomePage() {
  const [idea, setIdea] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!idea.trim() || idea.trim().length < 10) return
    setLoading(true)
    router.push(`/analyze?idea=${encodeURIComponent(idea.trim())}`)
  }

  return (
    <div style={{ paddingBottom: '80px' }}>
      {/* Hero + Form */}
      <div style={{
        display: 'grid', gridTemplateColumns: '1fr 300px', gap: '0',
        borderBottom: '1px solid #1C1C26', minHeight: '420px',
      }}>
        {/* Left: hero + form */}
        <div style={{ padding: '52px 40px 52px 0', borderRight: '1px solid #1C1C26' }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: '7px',
            background: 'rgba(232,164,58,0.08)', border: '1px solid rgba(232,164,58,0.2)',
            color: '#E8A43A', fontSize: '10px', letterSpacing: '0.14em',
            textTransform: 'uppercase', padding: '4px 12px', borderRadius: '20px', marginBottom: '22px',
          }}>
            <span style={{ width: '5px', height: '5px', borderRadius: '50%', background: '#E8A43A', display: 'inline-block' }} />
            AI-Powered Investment Analysis
          </div>

          <h1 style={{
            fontSize: '42px', fontWeight: '500', color: '#F5F2EC',
            lineHeight: '1.1', letterSpacing: '-0.5px', marginBottom: '14px',
          }}>VentureJury</h1>

          <p style={{ fontSize: '14px', color: '#4A4A5A', lineHeight: '1.75', maxWidth: '420px', marginBottom: '36px' }}>
            Six specialized AI agents debate, challenge, and assess your startup idea — delivering a structured report with viability scoring and a concrete action plan.
          </p>

          <div style={{ fontSize: '10px', color: '#333340', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '10px' }}>
            Submit your idea
          </div>

          <form onSubmit={handleSubmit}>
            <textarea
              value={idea}
              onChange={e => setIdea(e.target.value)}
              placeholder="Describe your startup concept — include the problem you solve, target market, revenue model, and any traction or validation you have..."
              rows={5}
              maxLength={2000}
              style={{
                width: '100%', background: '#0C0C14', border: '1px solid #1C1C26',
                color: '#C8C5BF', fontSize: '13px', padding: '14px 16px',
                borderRadius: '6px', resize: 'none', lineHeight: '1.65',
                outline: 'none', fontFamily: 'inherit', transition: 'border-color 0.15s',
              }}
              onFocus={e => e.target.style.borderColor = 'rgba(232,164,58,0.5)'}
              onBlur={e => e.target.style.borderColor = '#1C1C26'}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '10px' }}>
              <span style={{ fontSize: '11px', color: '#333340', fontFamily: 'monospace' }}>{idea.length} / 2000</span>
              <button
                type="submit"
                disabled={loading || idea.trim().length < 10}
                style={{
                  background: idea.trim().length >= 10 && !loading ? '#E8A43A' : '#1C1C26',
                  color: idea.trim().length >= 10 && !loading ? '#111118' : '#333340',
                  border: 'none', padding: '10px 24px', fontSize: '11px',
                  fontWeight: '500', letterSpacing: '0.1em', textTransform: 'uppercase',
                  borderRadius: '4px', cursor: idea.trim().length >= 10 && !loading ? 'pointer' : 'not-allowed',
                  fontFamily: 'inherit', transition: 'all 0.15s',
                }}
              >
                {loading ? 'Submitting...' : 'Analyze →'}
              </button>
            </div>
          </form>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '16px', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '10px', color: '#333340', letterSpacing: '0.08em', textTransform: 'uppercase' }}>Try:</span>
            {EXAMPLES.map(ex => (
              <button key={ex.label} onClick={() => setIdea(ex.text)} style={{
                background: 'none', border: '1px solid #1C1C26', color: '#4A4A5A',
                fontSize: '11px', padding: '4px 12px', borderRadius: '3px',
                cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.15s',
              }}
                onMouseOver={e => { e.currentTarget.style.borderColor = 'rgba(232,164,58,0.3)'; e.currentTarget.style.color = '#E8A43A' }}
                onMouseOut={e => { e.currentTarget.style.borderColor = '#1C1C26'; e.currentTarget.style.color = '#4A4A5A' }}
              >{ex.label}</button>
            ))}
          </div>
        </div>

        {/* Right: panel list */}
        <div style={{ padding: '28px 24px', background: '#0C0C14' }}>
          <div style={{ fontSize: '9px', color: '#333340', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: '16px' }}>
            Analysis Panel
          </div>
          {PANEL.map((agent, i) => (
            <div key={agent.id} style={{
              display: 'flex', gap: '12px', padding: '12px 0',
              borderBottom: i < PANEL.length - 1 ? '1px solid #1C1C26' : 'none',
            }}>
              <span style={{ fontSize: '10px', color: '#2A2A38', fontWeight: '500', minWidth: '20px', marginTop: '1px' }}>{agent.id}</span>
              <div>
                <div style={{ fontSize: '12px', color: '#8A8A9A', fontWeight: '500' }}>{agent.title}</div>
                <div style={{ fontSize: '10px', color: '#333340', marginTop: '3px', lineHeight: '1.5' }}>{agent.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Verdict scale */}
      <div style={{ padding: '40px 0 0' }}>
        <div style={{ fontSize: '10px', color: '#333340', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '16px' }}>
          Verdict Scale
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px' }}>
          {VERDICT_SCALE.map(v => (
            <div key={v.verdict} style={{
              background: v.bg, border: `1px solid ${v.border}`,
              padding: '18px', borderRadius: '6px',
            }}>
              <div style={{ fontSize: '16px', fontWeight: '500', color: v.color, marginBottom: '5px', fontFamily: 'monospace' }}>{v.range}</div>
              <div style={{ fontSize: '12px', fontWeight: '500', color: v.color, marginBottom: '5px' }}>{v.verdict}</div>
              <div style={{ fontSize: '11px', color: v.color, opacity: 0.6, lineHeight: '1.5' }}>{v.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
