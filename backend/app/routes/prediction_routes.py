"""
Prediction routes using MongoDB.
"""
import logging
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException
from pymongo.database import Database

from app.database import get_db
from app.dependencies import get_current_user
from app.schemas import UserResp, PredictionReq, PredictionResp, PredictionHistoryResp
from app.ml_model.predictor import predict_match, TEAMS

logger = logging.getLogger(__name__)
router = APIRouter()

@router.post("/predict", response_model=PredictionResp)
def run_prediction(
    req: PredictionReq,
    db: Database = Depends(get_db),
    current_user: UserResp = Depends(get_current_user)
):
    if req.team_a not in TEAMS or req.team_b not in TEAMS:
        raise HTTPException(status_code=400, detail="One or both teams not in FIFA 2026 roster limit.")
        
    if req.team_a == req.team_b:
        raise HTTPException(status_code=400, detail="A team cannot play itself.")
        
    probs = predict_match(db, req.team_a, req.team_b)
    
    # Store this prediction for user history
    doc = {
        "user_id": current_user.id,
        "team_a": req.team_a,
        "team_b": req.team_b,
        "win_prob_a": probs["win_a"],
        "win_prob_b": probs["win_b"],
        "draw_prob": probs["draw"],
        "created_at": datetime.now(timezone.utc)
    }
    
    res = db.predictions.insert_one(doc)
    
    return PredictionResp(
        id=str(res.inserted_id),
        team_a=req.team_a,
        team_b=req.team_b,
        win_prob_a=probs["win_a"],
        win_prob_b=probs["win_b"],
        draw_prob=probs["draw"],
        created_at=doc["created_at"]
    )

@router.get("/user/predictions", response_model=PredictionHistoryResp)
def list_user_predictions(
    limit: int = 10,
    offset: int = 0,
    db: Database = Depends(get_db),
    current_user: UserResp = Depends(get_current_user)
):
    cursor = db.predictions.find({"user_id": current_user.id}).sort("created_at", -1).skip(offset).limit(limit)
    total = db.predictions.count_documents({"user_id": current_user.id})
    
    preds = []
    for p in cursor:
        preds.append(PredictionResp(
            id=str(p["_id"]),
            team_a=p["team_a"],
            team_b=p["team_b"],
            win_prob_a=p["win_prob_a"],
            win_prob_b=p["win_prob_b"],
            draw_prob=p["draw_prob"],
            created_at=p["created_at"]
        ))
        
    return PredictionHistoryResp(total=total, items=preds)
