"""
Teams route — GET /teams
Returns the static list of FIFA World Cup 2026 teams from the ML model catalogue.
"""
import logging
from fastapi import APIRouter, Query
from app.ml_model.predictor import TEAMS
from app.schemas import TeamResp

logger = logging.getLogger(__name__)
router = APIRouter()

@router.get("/", response_model=list[TeamResp])
def get_teams(search: str | None = Query(None)):
    """
    Returns the static catalog of teams supported by the World Cup Predictor.
    """
    if search:
        s = search.lower()
        filtered = [t for t in TEAMS if s in t.lower()]
        return [{"id": t.lower().replace(" ", "-"), "name": t} for t in filtered]
        
    return [{"id": t.lower().replace(" ", "-"), "name": t} for t in TEAMS]
