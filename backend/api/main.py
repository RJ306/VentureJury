import os
import json
import asyncio
from typing import Optional, AsyncGenerator
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from sse_starlette.sse import EventSourceResponse
from pydantic import BaseModel
from dotenv import load_dotenv
from pathlib import Path

# Force load .env from backend folder regardless of where uvicorn is run from
env_path = Path(__file__).parent.parent / ".env"
load_dotenv(dotenv_path=env_path, override=True)

from core.graph import venture_graph, initial_state
from core.database import save_report, get_reports, get_report_by_id

app = FastAPI(title="VentureJury API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "https://*.vercel.app"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

AGENT_LABELS = {
    "market_analyst": "Market Analyst",
    "financial_advisor": "Financial Advisor",
    "strategist": "Strategist",
    "debate_phase": "Debate Phase",
    "fact_checker": "Fact Checker",
    "judge": "Judge",
}


class AnalyzeRequest(BaseModel):
    idea: str
    user_id: Optional[str] = None


def send_event(event: str, data: dict) -> str:
    return json.dumps({"event": event, "data": data})


async def run_workflow(idea: str, user_id: Optional[str]) -> AsyncGenerator[str, None]:
    state = initial_state(idea)

    yield send_event("start", {"message": "VentureJury panel convening...", "total_agents": 6})
    await asyncio.sleep(0.1)

    agent_order = [
        "market_analyst", "financial_advisor", "strategist",
        "debate_phase", "fact_checker", "judge"
    ]
    report_keys = {
        "market_analyst": "market_report",
        "financial_advisor": "financial_report",
        "strategist": "strategy_report",
        "debate_phase": "debate_report",
        "fact_checker": "fact_check_report",
        "judge": "final_report",
    }

    for i, agent_name in enumerate(agent_order):
        label = AGENT_LABELS[agent_name]
        yield send_event("agent_start", {
            "agent": agent_name,
            "label": label,
            "index": i,
            "message": f"{label} is analyzing..."
        })
        await asyncio.sleep(0.1)

        try:
            loop = asyncio.get_event_loop()
            # Run each agent step synchronously in executor to not block
            from agents.market_analyst import market_analyst
            from agents.financial_advisor import financial_advisor
            from agents.strategist import strategist
            from agents.debate_phase import debate_phase
            from agents.fact_checker import fact_checker
            from agents.judge import judge

            agent_fns = {
                "market_analyst": market_analyst,
                "financial_advisor": financial_advisor,
                "strategist": strategist,
                "debate_phase": debate_phase,
                "fact_checker": fact_checker,
                "judge": judge,
            }
            fn = agent_fns[agent_name]
            state = await loop.run_in_executor(None, fn, state)

            report_key = report_keys[agent_name]
            report_content = state.get(report_key, "")

            yield send_event("agent_done", {
                "agent": agent_name,
                "label": label,
                "index": i,
                "report": report_content,
                "viability_score": state.get("viability_score", 0) if agent_name == "judge" else None,
            })
        except Exception as e:
            yield send_event("error", {"agent": agent_name, "message": str(e)})
            return

    # Save to DB
    report_id = save_report(idea, state, user_id)

    yield send_event("complete", {
        "message": "Analysis complete!",
        "report_id": report_id,
        "viability_score": state.get("viability_score", 0),
        "final_report": state.get("final_report", ""),
    })


@app.post("/analyze")
async def analyze(req: AnalyzeRequest):
    if not req.idea or len(req.idea.strip()) < 10:
        raise HTTPException(status_code=400, detail="Idea must be at least 10 characters.")
    if len(req.idea) > 2000:
        raise HTTPException(status_code=400, detail="Idea must be under 2000 characters.")

    async def stream():
        async for chunk in run_workflow(req.idea.strip(), req.user_id):
            yield {"data": chunk}

    return EventSourceResponse(stream())


@app.get("/reports")
async def list_reports(user_id: Optional[str] = Query(None), limit: int = Query(20)):
    return get_reports(user_id=user_id, limit=limit)


@app.get("/reports/{report_id}")
async def get_report(report_id: str):
    report = get_report_by_id(report_id)
    if not report:
        raise HTTPException(status_code=404, detail="Report not found")
    return report


@app.get("/health")
async def health():
    return {"status": "ok", "version": "1.0.0"}
