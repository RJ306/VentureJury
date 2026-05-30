import os
import json
from datetime import datetime
from typing import Optional

_supabase = None


def get_supabase():
    global _supabase
    if _supabase is None:
        url = os.getenv("SUPABASE_URL", "")
        key = os.getenv("SUPABASE_KEY", "")
        if url and key:
            from supabase import create_client
            _supabase = create_client(url, key)
    return _supabase


def save_report(idea: str, state: dict, user_id: Optional[str] = None) -> Optional[str]:
    sb = get_supabase()
    if not sb:
        return None
    try:
        data = {
            "idea": idea,
            "market_report": state.get("market_report", ""),
            "financial_report": state.get("financial_report", ""),
            "strategy_report": state.get("strategy_report", ""),
            "debate_report": state.get("debate_report", ""),
            "fact_check_report": state.get("fact_check_report", ""),
            "final_report": state.get("final_report", ""),
            "viability_score": state.get("viability_score", 0),
            "user_id": user_id,
            "created_at": datetime.utcnow().isoformat(),
        }
        result = sb.table("reports").insert(data).execute()
        return result.data[0]["id"] if result.data else None
    except Exception as e:
        print(f"Supabase save error: {e}")
        return None


def get_reports(user_id: Optional[str] = None, limit: int = 20) -> list:
    sb = get_supabase()
    if not sb:
        return []
    try:
        query = sb.table("reports").select("id,idea,viability_score,created_at").order("created_at", desc=True).limit(limit)
        if user_id:
            query = query.eq("user_id", user_id)
        result = query.execute()
        return result.data or []
    except Exception as e:
        print(f"Supabase fetch error: {e}")
        return []


def get_report_by_id(report_id: str) -> Optional[dict]:
    sb = get_supabase()
    if not sb:
        return None
    try:
        result = sb.table("reports").select("*").eq("id", report_id).single().execute()
        return result.data
    except Exception as e:
        print(f"Supabase fetch error: {e}")
        return None
