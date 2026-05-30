from core.state import VentureState
from core.llm import call_llm

SYSTEM = """You are a Senior Financial Advisor specializing in startup viability assessment.
You evaluate revenue models, unit economics, and financial sustainability.
Be rigorous and skeptical. Point out unrealistic assumptions."""

def financial_advisor(state: VentureState) -> VentureState:
    prompt = f"""Evaluate the financial viability of this startup idea:

IDEA: {state['idea']}

MARKET CONTEXT (from Market Analyst):
{state['market_report']}

Provide a structured Financial Analysis covering:
1. **Revenue Model** — How does this make money? Is the model sound?
2. **Unit Economics** — Estimated CAC, LTV, LTV:CAC ratio
3. **Cost Structure** — Key cost drivers, fixed vs variable
4. **Path to Profitability** — Realistic timeline and milestones
5. **Funding Requirements** — How much needed to reach key milestones?
6. **Financial Risk Score** — Rate financial risk 1-10 (10 = highest risk)

Challenge optimistic assumptions. Note where numbers don't add up."""

    report = call_llm(SYSTEM, prompt, max_tokens=2000)
    return {**state, "financial_report": report, "current_agent": "financial_advisor"}
