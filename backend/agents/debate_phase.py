from core.state import VentureState
from core.llm import call_llm

SYSTEM = """You are a Debate Moderator who identifies contradictions and blind spots between expert analyses.
Your job is to surface where analysts disagree, where assumptions are unsupported, and what critical questions remain unanswered.
Be adversarial and precise."""

def debate_phase(state: VentureState) -> VentureState:
    prompt = f"""Review these three expert analyses of the same startup idea and conduct a structured debate:

IDEA: {state['idea']}

--- MARKET ANALYST REPORT ---
{state['market_report']}

--- FINANCIAL ADVISOR REPORT ---
{state['financial_report']}

--- STRATEGIST REPORT ---
{state['strategy_report']}

Conduct a debate analysis covering:
1. **Key Contradictions** — Where do the analysts disagree or make conflicting assumptions?
2. **Unsupported Claims** — Which claims lack evidence or are overly optimistic?
3. **Blind Spots** — What important factors did ALL analysts miss?
4. **Cross-Cutting Risks** — What risks compound across market, financial, and execution dimensions?
5. **Stress-Test Questions** — Top 5 hardest questions an investor would ask this founder
6. **Revised Risk Assessment** — After debate, overall risk level: Low / Medium / High / Very High

Be harsh but fair. This is the most valuable part of the analysis."""

    report = call_llm(SYSTEM, prompt, max_tokens=2000)
    return {**state, "debate_report": report, "current_agent": "debate_phase"}
