"""
Player routes using MongoDB.
"""
import logging
import math
from typing import Optional
from fastapi import APIRouter, Depends, Query
from pymongo.database import Database

from app.database import get_db

logger = logging.getLogger(__name__)
router = APIRouter()

@router.get("/")
def get_players(
    team: Optional[str] = Query(None, description="Filter by team name"),
    search: Optional[str] = Query(None, description="Search player name"),
    page: int = Query(1, ge=1),
    size: int = Query(20, ge=1, le=100),
    db: Database = Depends(get_db)
):
    query = {}
    if team:
        query["team"] = {"$regex": team, "$options": "i"}
    if search:
        query["player_name"] = {"$regex": search, "$options": "i"}
        
    total = db.players.count_documents(query)
    cursor = db.players.find(query).sort("rating", -1).skip((page - 1) * size).limit(size)
    
    players = []
    for p in cursor:
        p["_id"] = str(p["_id"])
        players.append(p)
        
    return {
        "total": total,
        "page": page,
        "size": size,
        "pages": math.ceil(total / size) if total > 0 else 0,
        "data": players
    }

@router.get("/{player_id}")
def get_player(player_id: str, db: Database = Depends(get_db)):
    from bson.errors import InvalidId
    from bson.objectid import ObjectId
    from fastapi import HTTPException
    
    try:
        query_id = ObjectId(player_id)
    except InvalidId:
        raise HTTPException(status_code=400, detail="Invalid Player ID format")
        
    p = db.players.find_one({"_id": query_id})
    if not p:
        raise HTTPException(status_code=404, detail="Player not found")
        
    p["_id"] = str(p["_id"])
    return p
