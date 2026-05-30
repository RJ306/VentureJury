from langgraph.graph import StateGraph, END
from core.state import VentureState
from agents.market_analyst import market_analyst
from agents.financial_advisor import financial_advisor
from agents.strategist import strategist
from agents.debate_phase import debate_phase
from agents.fact_checker import fact_checker
from agents.judge import judge


def build_graph():
    graph = StateGraph(VentureState)

    graph.add_node("market_analyst", market_analyst)
    graph.add_node("financial_advisor", financial_advisor)
    graph.add_node("strategist", strategist)
    graph.add_node("debate_phase", debate_phase)
    graph.add_node("fact_checker", fact_checker)
    graph.add_node("judge", judge)

    graph.set_entry_point("market_analyst")
    graph.add_edge("market_analyst", "financial_advisor")
    graph.add_edge("financial_advisor", "strategist")
    graph.add_edge("strategist", "debate_phase")
    graph.add_edge("debate_phase", "fact_checker")
    graph.add_edge("fact_checker", "judge")
    graph.add_edge("judge", END)

    return graph.compile()


venture_graph = build_graph()


def initial_state(idea: str) -> VentureState:
    return VentureState(
        idea=idea,
        market_report="",
        financial_report="",
        strategy_report="",
        debate_report="",
        fact_check_report="",
        final_report="",
        viability_score=0.0,
        current_agent="",
        error=None,
    )
