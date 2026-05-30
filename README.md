# ⚖️ VentureJury — AI Startup Consulting Platform

A multi-agent AI system that evaluates startup ideas through 6 specialized agents: Market Analyst, Financial Advisor, Strategist, Debate Phase, Fact Checker, and Judge.

---

## 📁 Project Structure

```
venturejury/
├── backend/                  # Python FastAPI + LangGraph
│   ├── agents/               # 6 agent files
│   │   ├── market_analyst.py
│   │   ├── financial_advisor.py
│   │   ├── strategist.py
│   │   ├── debate_phase.py
│   │   ├── fact_checker.py
│   │   └── judge.py
│   ├── api/
│   │   └── main.py           # FastAPI app with SSE streaming
│   ├── core/
│   │   ├── state.py          # LangGraph state definition
│   │   ├── llm.py            # Anthropic client
│   │   ├── graph.py          # LangGraph workflow
│   │   └── database.py       # Supabase helpers
│   ├── requirements.txt
│   └── .env.example
├── frontend/                 # Next.js 14
│   ├── app/
│   │   ├── page.tsx          # Home + idea submission
│   │   ├── analyze/page.tsx  # Live streaming results
│   │   ├── history/page.tsx  # Past reports
│   │   ├── report/[id]/page.tsx  # Full report view
│   │   ├── layout.tsx
│   │   └── globals.css
│   ├── package.json
│   └── .env.local.example
└── supabase_schema.sql       # Database setup
```

---

## 🚀 Setup Guide

### Step 1: Get Your API Keys

**Anthropic API Key (Required)**
1. Go to https://console.anthropic.com → Sign up
2. You get $5 free credits (enough for ~50+ runs)
3. Go to API Keys → Create Key → Copy it

**Supabase (Required for report saving)**
1. Go to https://supabase.com → New Project
2. Go to Settings → API → copy Project URL and anon key
3. Run `supabase_schema.sql` in your Supabase SQL Editor

**Tavily API Key (Optional — for live fact-checking)**
1. Go to https://tavily.com → Sign up (free tier available)
2. Copy your API key

---

### Step 2: Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate        # Mac/Linux
# venv\Scripts\activate         # Windows

# Install dependencies
pip install -r requirements.txt

# Set up environment variables
cp .env.example .env
# Edit .env and fill in your keys:
# ANTHROPIC_API_KEY=sk-ant-...
# TAVILY_API_KEY=tvly-...        (optional)
# SUPABASE_URL=https://...
# SUPABASE_KEY=eyJ...

# Run the backend
$env:PYTHONPATH = "E:\Downloads\venturejury\backend"
uvicorn api.main:app --reload --port 8000
```

Backend will be running at http://localhost:8000
Test it: http://localhost:8000/health

---

### Step 3: Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Set up environment variables
cp .env.local.example .env.local
# Edit .env.local:
# NEXT_PUBLIC_API_URL=http://localhost:8000
# NEXT_PUBLIC_SUPABASE_URL=https://...
# NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...

# Run the frontend
npm run dev
```

Frontend will be at http://localhost:3000

---

## 🎮 How to Use

1. Open http://localhost:3000
2. Type or paste your startup idea (or click an Example)
3. Click "Evaluate My Startup Idea"
4. Watch each agent analyze in real time
5. Click any agent on the left panel to read their report
6. View your final viability score and verdict
7. All reports are saved in History

---

## 💡 Tips for Development

**Use Claude Haiku** (already set in `core/llm.py`) — it's cheapest and fast.
Switch to `claude-sonnet-4-6` in `core/llm.py` for higher quality final demos.

**Cost estimate per run:**
- Claude Haiku: ~$0.02–0.05 per full evaluation
- Claude Sonnet: ~$0.15–0.40 per full evaluation
- $5 free credits = ~100–250 test runs with Haiku

**If you don't have Tavily**, the Fact Checker still works — it falls back to Claude's training knowledge.

**If you don't have Supabase**, reports won't be saved but everything else works fine.

---

## 🚢 Deployment

**Frontend → Vercel**
```bash
cd frontend
npx vercel
# Add environment variables in Vercel dashboard
```

**Backend → Railway**
1. Go to https://railway.app → New Project → Deploy from GitHub
2. Select your repo, set root directory to `backend/api`
3. Add environment variables in Railway dashboard
4. Set start command: `uvicorn main:app --host 0.0.0.0 --port $PORT`

After deploying backend, update `NEXT_PUBLIC_API_URL` in Vercel to your Railway URL.

---

## 🔧 Customization

**Add a new agent:** Create `backend/agents/my_agent.py`, add it to `core/graph.py`

**Change the LLM model:** Edit `MODEL` in `core/llm.py`

**Change agent prompts:** Edit the `SYSTEM` and `prompt` in each agent file

**Add authentication:** Supabase Auth is already in the stack — add `@supabase/auth-ui-react` to frontend

---

## 👩‍💻 Team

- Rafia Jamil (22K-4397) — AI & Backend
- Anaksha Janki (22K-4293) — Frontend & Infrastructure
