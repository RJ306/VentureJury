import os
from core.state import VentureState
from core.llm import call_llm

def _try_tavily_search(query: str) -> str:
    try:
        from tavily import TavilyClient
        key = os.getenv("TAVILY_API_KEY", "")
        if not key:
            return ""
        client = TavilyClient(api_key=key)
        results = client.search(query=query, max_results=3)
        snippets = []
        for r in results.get("results", []):
            snippets.append(f"- {r.get('title', '')}: {r.get('content', '')[:200]}")
        return "\n".join(snippets)
    except Exception:
        return ""


SYSTEM = """You are a rigorous Fact Checker for a startup consulting firm.
You verify claims made in analyses against real-world data.
Flag anything unverified, exaggerated, or factually incorrect."""

def fact_checker(state: VentureState) -> VentureState:
    # Extract key claims to verify
    extract_prompt = f"""From this startup analysis, list the 3 most important factual claims that should be verified with real data (market sizes, competitor names, growth rates, etc.):

MARKET REPORT: {state['market_report'][:500]}
FINANCIAL REPORT: {state['financial_report'][:300]}

List only the claims, one per line."""

    claims_text = call_llm("You extract factual claims concisely.", extract_prompt, max_tokens=2000)
    claims = [c.strip("- ").strip() for c in (claims_text or "").strip().split("\n") if c.strip()]
    web_evidence = ""
    for claim in claims[:2]:
        result = _try_tavily_search(claim)
        if result:
            web_evidence += f"\nSearch: {claim}\n{result}\n"

    if not web_evidence:
        web_evidence = "Note: Live web search unavailable (no Tavily key). Fact-checking based on training knowledge only."

    prompt = f"""Fact-check the key claims from this startup analysis:

IDEA: {state['idea']}

CLAIMS TO VERIFY:
{claims_text}

WEB EVIDENCE:
{web_evidence}

FULL ANALYSIS CONTEXT:
Market: {state['market_report'][:400]}
Financial: {state['financial_report'][:300]}
Debate findings: {state['debate_report'][:400]}

Provide:
1. **Verified Claims** — What checks out?
2. **Disputed Claims** — What appears exaggerated or incorrect?
3. **Unverifiable Claims** — What needs primary research?
4. **Overall Accuracy Assessment** — How reliable is this analysis?
5. **Fact-Check Score** — Rate accuracy 1-10 (10 = fully accurate)"""

    report = call_llm(SYSTEM, prompt, max_tokens=2000)
    return {**state, "fact_check_report": report, "current_agent": "fact_checker"}
