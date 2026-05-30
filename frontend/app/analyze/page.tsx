'use client'
import { useEffect, useState, useRef, Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

const AGENTS = [
  { key: 'market_analyst', label: 'Market Analyst', id: '01' },
  { key: 'financial_advisor', label: 'Financial Advisor', id: '02' },
  { key: 'strategist', label: 'Strategist', id: '03' },
  { key: 'debate_phase', label: 'Debate Moderator', id: '04' },
  { key: 'fact_checker', label: 'Fact Checker', id: '05' },
  { key: 'judge', label: 'Lead Partner', id: '06' },
]

type AgentStatus = 'waiting' | 'active' | 'done' | 'error'

function getVerdictStyle(score: number) {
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

function AnalyzeContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const idea = searchParams.get('idea') || ''
  const [results, setResults] = useState<Record<string, { status: AgentStatus; report: string }>>(
    Object.fromEntries(AGENTS.map(a => [a.key, { status: 'waiting', report: '' }]))
  )
  const [activeTab, setActiveTab] = useState<string | null>(null)
  const [finalScore, setFinalScore] = useState<number | null>(null)
  const [reportId, setReportId] = useState<string | null>(null)
  const [status, setStatus] = useState<'idle' | 'running' | 'done' | 'error'>('idle')
  const [errorMsg, setErrorMsg] = useState('')
  const started = useRef(false)

  const doneCount = AGENTS.filter(a => results[a.key]?.status === 'done').length

  useEffect(() => {
    if (!idea || started.current) return
    started.current = true
    setStatus('running')

    const fetchStream = async () => {
      try {
        const res = await fetch(`${API_URL}/analyze`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ idea }),
        })
        if (!res.ok) throw new Error(`Server error: ${res.status}`)
        if (!res.body) throw new Error('No response body')

        const reader = res.body.getReader()
        const decoder = new TextDecoder()
        let buffer = ''

        while (true) {
          const { done, value } = await reader.read()
          if (done) break
          buffer += decoder.decode(value, { stream: true })
          const lines = buffer.split('\n')
          buffer = lines.pop() || ''

          for (const line of lines) {
            if (!line.startsWith('data:')) continue
            const raw = line.slice(5).trim()
            if (!raw) continue
            try {
              const { event, data } = JSON.parse(raw)
              if (event === 'agent_start') {
                setResults(prev => ({ ...prev, [data.agent]: { ...prev[data.agent], status: 'active' } }))
                setActiveTab(data.agent)
              } else if (event === 'agent_done') {
                setResults(prev => ({ ...prev, [data.agent]: { status: 'done', report: data.report || '' } }))
                if (data.viability_score) setFinalScore(data.viability_score)
                setActiveTab(data.agent)
              } else if (event === 'complete') {
                setStatus('done')
                if (data.report_id) setReportId(data.report_id)
                if (data.viability_score) setFinalScore(data.viability_score)
              } else if (event === 'error') {
                setResults(prev => ({ ...prev, [data.agent]: { status: 'error', report: `Error: ${data.message}` } }))
                setStatus('error')
                setErrorMsg(data.message)
              }
            } catch {}
          }
        }
      } catch (err: any) {
        setStatus('error')
        setErrorMsg(err.message || 'Connection failed')
      }
    }
    fetchStream()
  }, [idea])

  const verdict = finalScore !== null ? getVerdictStyle(finalScore) : null
  const activeAgent = AGENTS.find(a => results[a.key]?.status === 'active')

  return (
    <div style={{ paddingTop: '40px', paddingBottom: '60px' }}>
      {/* Page header */}
      <div style={{ borderBottom: '1px solid #1C1C26', paddingBottom: '20px', marginBottom: '32px' }}>
        <button onClick={() => router.push('/')} style={{
          background: 'none', border: 'none', fontSize: '11px', color: '#4A4A5A',
          letterSpacing: '0.06em', textTransform: 'uppercase', cursor: 'pointer',
          marginBottom: '14px', fontFamily: 'inherit', padding: 0,
          transition: 'color 0.15s',
        }}
          onMouseOver={e => e.currentTarget.style.color = '#E8A43A'}
          onMouseOut={e => e.currentTarget.style.color = '#4A4A5A'}
        >← Back to Submission</button>
        <h1 style={{ fontSize: '22px', fontWeight: '500', color: '#F5F2EC', marginBottom: '8px', letterSpacing: '-0.3px' }}>
          Analysis in Progress
        </h1>
        <p style={{ fontSize: '12px', color: '#4A4A5A', lineHeight: '1.6', maxWidth: '700px', fontStyle: 'italic' }}>
          "{idea.length > 140 ? idea.slice(0, 140) + '...' : idea}"
        </p>
      </div>

      {status === 'error' && (
        <div style={{ background: 'rgba(224,85,85,0.1)', border: '1px solid rgba(224,85,85,0.3)', padding: '12px 16px', marginBottom: '24px', fontSize: '13px', color: '#E05555', borderRadius: '4px' }}>
          Analysis error: {errorMsg}. Ensure the backend is running and your API key is configured.
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr', gap: '24px' }}>
        {/* Left sidebar */}
        <div>
          {/* Agent list */}
          <div style={{ border: '1px solid #1C1C26', borderRadius: '6px', overflow: 'hidden', marginBottom: '20px' }}>
            <div style={{ padding: '10px 16px', background: '#0C0C14', borderBottom: '1px solid #1C1C26' }}>
              <div style={{ fontSize: '9px', letterSpacing: '0.12em', textTransform: 'uppercase', color: '#333340' }}>Panel Status</div>
            </div>
            {AGENTS.map((agent, i) => {
              const r = results[agent.key]
              const isActive = r.status === 'active'
              const isDone = r.status === 'done'
              const isSelected = activeTab === agent.key
              return (
                <div
                  key={agent.key}
                  onClick={() => r.report && setActiveTab(agent.key)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '12px',
                    padding: '11px 16px',
                    borderBottom: i < AGENTS.length - 1 ? '1px solid #1C1C26' : 'none',
                    cursor: r.report ? 'pointer' : 'default',
                    background: isSelected ? '#1C1C2E' : 'transparent',
                    transition: 'background 0.15s',
                  }}
                >
                  <span style={{ fontSize: '10px', color: isSelected ? '#E8A43A' : '#2A2A38', flexShrink: 0, width: '20px', fontFamily: 'monospace' }}>{agent.id}</span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: '12px', fontWeight: '500', color: isSelected ? '#F5F2EC' : '#8A8A9A', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {agent.label}
                    </div>
                    <div style={{ fontSize: '10px', marginTop: '2px', color: isActive ? '#E8A43A' : isDone ? '#3DBA72' : '#2A2A38', letterSpacing: '0.04em' }}>
                      {r.status === 'waiting' ? 'Awaiting' : r.status === 'active' ? 'Analyzing...' : r.status === 'done' ? 'Complete' : 'Error'}
                    </div>
                  </div>
                  {isDone && <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#3DBA72', flexShrink: 0 }} />}
                  {isActive && <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#E8A43A', flexShrink: 0 }} />}
                </div>
              )
            })}
          </div>

          {/* Progress bar */}
          <div style={{ marginBottom: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '7px' }}>
              <span style={{ fontSize: '9px', letterSpacing: '0.1em', textTransform: 'uppercase', color: '#333340' }}>Progress</span>
              <span style={{ fontSize: '10px', color: '#4A4A5A', fontFamily: 'monospace' }}>{doneCount}/6</span>
            </div>
            <div style={{ height: '2px', background: '#1C1C26', borderRadius: '1px' }}>
              <div style={{ height: '100%', background: '#E8A43A', width: `${(doneCount / 6) * 100}%`, transition: 'width 0.5s ease', borderRadius: '1px' }} />
            </div>
          </div>

          {/* Score box */}
          {finalScore !== null && verdict && (
            <div style={{ border: `1px solid ${verdict.border}`, background: verdict.bg, padding: '20px', textAlign: 'center', borderRadius: '6px' }}>
              <div style={{ fontSize: '9px', letterSpacing: '0.12em', textTransform: 'uppercase', color: verdict.color, opacity: 0.7, marginBottom: '8px' }}>Viability Score</div>
              <div style={{ fontSize: '52px', fontWeight: '500', color: verdict.color, lineHeight: 1 }}>{finalScore}</div>
              <div style={{ fontSize: '10px', color: verdict.color, opacity: 0.5, fontFamily: 'monospace', marginBottom: '10px' }}>out of 10</div>
              <div style={{ fontSize: '11px', fontWeight: '500', letterSpacing: '0.1em', color: verdict.color, textTransform: 'uppercase', marginBottom: '16px' }}>{verdict.label}</div>
              {reportId && (
                <a href={`/report/${reportId}`} style={{
                  display: 'block', background: verdict.color, color: '#111118',
                  padding: '8px', fontSize: '11px', letterSpacing: '0.08em',
                  textTransform: 'uppercase', textDecoration: 'none', fontWeight: '500',
                  borderRadius: '4px',
                }}>View Full Report →</a>
              )}
            </div>
          )}

          {status === 'running' && !finalScore && (
            <div style={{ border: '1px solid #1C1C26', padding: '16px', textAlign: 'center', borderRadius: '6px', background: '#0C0C14' }}>
              <div style={{ fontSize: '11px', color: '#4A4A5A' }}>
                {activeAgent ? `${activeAgent.label} is working...` : 'Convening panel...'}
              </div>
            </div>
          )}
        </div>

        {/* Main content */}
        <div>
          {activeTab && results[activeTab]?.report ? (
            <div>
              <div style={{ borderBottom: '1px solid #1C1C26', paddingBottom: '16px', marginBottom: '24px' }}>
                <div style={{ fontSize: '9px', letterSpacing: '0.12em', textTransform: 'uppercase', color: '#4A4A5A', marginBottom: '6px' }}>
                  {AGENTS.find(a => a.key === activeTab)?.id} — Analysis Report
                </div>
                <h2 style={{ fontSize: '20px', fontWeight: '500', color: '#F5F2EC', letterSpacing: '-0.3px' }}>
                  {AGENTS.find(a => a.key === activeTab)?.label}
                </h2>
              </div>
              <div className="report-prose">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {cleanMarkdown(results[activeTab].report)}
                </ReactMarkdown>
              </div>
            </div>
          ) : (
            <div style={{ border: '1px solid #1C1C26', padding: '60px', textAlign: 'center', borderRadius: '6px', background: '#0C0C14' }}>
              {status === 'running' ? (
                <>
                  <div style={{ width: '22px', height: '22px', border: '2px solid #1C1C26', borderTopColor: '#E8A43A', borderRadius: '50%', margin: '0 auto 16px', animation: 'spin 0.8s linear infinite' }} />
                  <p style={{ fontSize: '13px', color: '#4A4A5A' }}>
                    {activeAgent ? `${activeAgent.label} is analyzing your submission...` : 'Assembling the panel...'}
                  </p>
                  <p style={{ fontSize: '11px', color: '#2A2A38', marginTop: '8px' }}>Reports will appear here as each agent completes their analysis</p>
                </>
              ) : (
                <p style={{ fontSize: '13px', color: '#4A4A5A' }}>Select an agent from the panel to view their report</p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default function AnalyzePage() {
  return (
    <Suspense fallback={<div style={{ padding: '60px', textAlign: 'center', color: '#4A4A5A' }}>Loading...</div>}>
      <AnalyzeContent />
    </Suspense>
  )
}
