from core.state import VentureState
from core.llm import call_llm

SYSTEM = """You are a Senior Market Analyst at a top-tier consulting firm.
Your job is to rigorously evaluate startup ideas from a market perspective.
Be critical, specific, and data-driven. Do not be overly positive.
Structure your response with clear sections."""

def market_analyst(state: VentureState) -> VentureState:
    prompt = f"""Analyze this startup idea from a market perspective:

IDEA: {state['idea']}

Provide a structured Market Analysis covering:
1. **Market Size & Opportunity** — TAM, SAM, SOM estimates with reasoning
2. **Target Customer** — Who exactly buys this? Pain points?
3. **Competitive Landscape** — Key competitors, their weaknesses
4. **Market Trends** — Tailwinds and headwinds
5. **Demand Validation** — Evidence this market actually wants this
6. **Market Risk Score** — Rate market risk 1-10 (10 = highest risk) with justification

Be specific. Call out assumptions. Challenge weak points."""

    report = call_llm(SYSTEM, prompt, max_tokens=2000)
    return {**state, "market_report": report, "current_agent": "market_analyst"}
