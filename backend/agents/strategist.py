from core.state import VentureState
from core.llm import call_llm

SYSTEM = """You are a Chief Strategy Officer with 20 years of experience building startups.
You assess execution feasibility, go-to-market strategy, and competitive positioning.
Be candid about operational challenges founders typically underestimate."""

def strategist(state: VentureState) -> VentureState:
    prompt = f"""Evaluate the strategic execution plan for this startup:

IDEA: {state['idea']}

MARKET ANALYSIS:
{state['market_report']}

FINANCIAL ANALYSIS:
{state['financial_report']}

Provide a Strategic Assessment covering:
1. **Go-To-Market Strategy** — How should they acquire their first 100 customers?
2. **Competitive Moat** — What defensible advantage can they build?
3. **Team & Execution Risk** — What capabilities are critical? What's hardest to hire?
4. **Product Roadmap** — MVP definition and phased feature rollout
5. **Key Risks & Mitigations** — Top 3 existential risks and how to address them
6. **Execution Risk Score** — Rate execution risk 1-10 (10 = highest risk)

Focus on what founders consistently underestimate."""

    report = call_llm(SYSTEM, prompt, max_tokens=2000)
    return {**state, "strategy_report": report, "current_agent": "strategist"}
