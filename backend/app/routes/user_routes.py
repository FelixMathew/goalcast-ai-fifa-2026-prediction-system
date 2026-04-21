"""
User routes — profile and admin utilities using MongoDB.
"""
import logging
from fastapi import APIRouter, Depends
from pymongo.database import Database

from app.database import get_db
from app.dependencies import get_current_user
from app.schemas import UserResp

logger = logging.getLogger(__name__)
router = APIRouter()

@router.get("/me", response_model=UserResp)
def get_me(current_user: UserResp = Depends(get_current_user)):
    return current_user

@router.get("/stats")
def get_user_stats(
    db: Database = Depends(get_db),
    current_user: UserResp = Depends(get_current_user)
):
    """
    Returns aggregate stats for the current user's predictions.
    """
    pipeline = [
        {"$match": {"user_id": current_user.id}},
        {"$group": {
            "_id": None,
            "total_predictions": {"$sum": 1},
            "avg_draw_prob": {"$avg": "$draw_prob"}
        }}
    ]
    res = list(db.predictions.aggregate(pipeline))
    if not res:
        return {"total_predictions": 0, "avg_draw_prob": 0.0}
        
    return {
        "total_predictions": res[0]["total_predictions"],
        "avg_draw_prob": round(res[0]["avg_draw_prob"], 4)
    }
