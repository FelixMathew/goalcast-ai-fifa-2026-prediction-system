"""
Matches routes using MongoDB.
"""
import logging
import math
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from pymongo.database import Database
from bson import ObjectId

from app.database import get_db

logger = logging.getLogger(__name__)
router = APIRouter()

@router.get("/")
def get_matches(
    team: Optional[str] = Query(None, description="Filter by team name"),
    tournament: Optional[str] = Query(None, description="Filter by tournament name"),
    page: int = Query(1, ge=1),
    size: int = Query(20, ge=1, le=100),
    db: Database = Depends(get_db)
):
    query = {}
    if team:
        # Case insensitive regex
        query["$or"] = [
            {"team_a": {"$regex": team, "$options": "i"}},
            {"team_b": {"$regex": team, "$options": "i"}}
        ]
    if tournament:
        query["tournament"] = {"$regex": tournament, "$options": "i"}
        
    total = db.matches.count_documents(query)
    cursor = db.matches.find(query).sort("date", -1).skip((page - 1) * size).limit(size)
    
    matches = []
    for m in cursor:
        m["_id"] = str(m["_id"])
        matches.append(m)
        
    return {
        "total": total,
        "page": page,
        "size": size,
        "pages": math.ceil(total / size) if total > 0 else 0,
        "data": matches
    }

@router.get("/h2h")
def get_head_to_head(
    team_a: str = Query(...),
    team_b: str = Query(...),
    db: Database = Depends(get_db)
):
    query = {
        "$or": [
            {"team_a": team_a, "team_b": team_b},
            {"team_a": team_b, "team_b": team_a}
        ]
    }
    total = db.matches.count_documents(query)
    cursor = db.matches.find(query).sort("date", -1)
    
    matches = []
    for m in cursor:
        m["_id"] = str(m["_id"])
        matches.append(m)
        
    return {
        "team_a": team_a,
        "team_b": team_b,
        "total_matches": total,
        "history": matches
    }
