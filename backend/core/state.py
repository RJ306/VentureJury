from typing import TypedDict, Optional
from pydantic import BaseModel


class AgentReport(BaseModel):
    agent: str
    content: str
    score: Optional[float] = None


class VentureState(TypedDict):
    idea: str
    market_report: str
    financial_report: str
    strategy_report: str
    debate_report: str
    fact_check_report: str
    final_report: str
    viability_score: float
    current_agent: str
    error: Optional[str]
