import re
from core.state import VentureState
from core.llm import call_llm

SYSTEM = """You are the Lead Partner at a top venture capital firm and consulting house.
You synthesize all expert inputs into a definitive, structured business assessment.
Your verdict carries weight. Be decisive, clear, and actionable.

Use this scoring scale strictly:
- 1-2/10: Completely unviable, no real market, broken concept (e.g. pet rock rental)
- 3-4/10: Serious fundamental flaws, needs complete rethink
- 5-6/10: Viable idea but significant challenges to solve (CONDITIONAL GO)
- 7-8/10: Strong idea with real market, solid economics, manageable risks (GO)
- 9-10/10: Exceptional, rare opportunity (STRONG GO)

Score calibration: 1-2 = broken idea, 3-4 = major flaws, 5-6 = conditional, 7-8 = strong, 9-10 = exceptional.
Do NOT default to 5. Give the honest score the idea deserves."""

def judge(state: VentureState) -> VentureState:
    prompt = f"""You have received analyses from Market Analyst, Financial Advisor, Strategist, Debate Moderator, and Fact Checker on this startup idea. Synthesize everything into a final verdict.

STARTUP IDEA: {state['idea']}

--- MARKET ANALYSIS ---
{state['market_report']}

--- FINANCIAL ANALYSIS ---
{state['financial_report']}

--- STRATEGIC ANALYSIS ---
{state['strategy_report']}

--- DEBATE FINDINGS ---
{state['debate_report']}

--- FACT CHECK ---
{state['fact_check_report']}

Deliver a comprehensive Final Business Report:

## Executive Summary
(3-4 sentences summarizing the opportunity and your verdict)

## Viability Score
Overall score: X/10
Breakdown:
- Market Opportunity: X/10
- Financial Viability: X/10
- Execution Feasibility: X/10
- Originality/Moat: X/10

## Verdict
[STRONG GO / GO / CONDITIONAL GO / NO GO]
Reasoning: (2-3 sentences)

## Top 3 Strengths
1.
2.
3.

## Top 3 Critical Weaknesses
1.
2.
3.

## Recommended Action Plan
**Immediate (0-3 months):**
**Short-term (3-12 months):**
**Long-term (1-3 years):**

## Risk Matrix
| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|------------|
| (list 4 key risks)

## Final Recommendation
(Decisive closing paragraph with specific next steps)"""

    report = call_llm(SYSTEM, prompt, max_tokens=3000)

    # Debug - print report snippet to terminal so we can see exact format
    print("=== JUDGE REPORT SNIPPET ===")
    print(report[:500])
    print("============================")

    # Extract viability score
    score = 5.0
    patterns = [
        r'Overall score[:\s\*]+(\d+(?:\.\d+)?)\s*/\s*10',
        r'Overall Score[:\s\*]+(\d+(?:\.\d+)?)\s*/\s*10',
        r'overall score[:\s\*]+(\d+(?:\.\d+)?)\s*/\s*10',
        r'\*\*(\d+(?:\.\d+)?)/10\*\*',
        r'(\d+(?:\.\d+)?)\s*/\s*10\s*[-–]\s*(?:a|an|this)',
        r'(\d+(?:\.\d+)?)/10',  # last resort - any X/10
    ]
    for pattern in patterns:
        match = re.search(pattern, report)
        if match:
            val = float(match.group(1))
            if 1 <= val <= 10:
                score = val
                break

    print(f"=== EXTRACTED SCORE: {score} ===")

    return {**state, "final_report": report, "viability_score": score, "current_agent": "judge"}
