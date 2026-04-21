"""
Machine-learning prediction model for match outcomes using MongoDB features.
"""
import logging
import os
import joblib
from pathlib import Path
from pymongo.database import Database
from sklearn.linear_model import LogisticRegression
import numpy as np

logger = logging.getLogger(__name__)

# List of the 2026 World Cup teams (example)
TEAMS = [
    "Argentina", "France", "Brazil", "England", "Portugal",
    "Spain", "Germany", "Italy", "Netherlands", "Belgium",
    "USA", "Mexico", "Croatia", "Uruguay", "Morocco", "Japan"
]
TEAM_RANKS = {t: 16 - i for i, t in enumerate(TEAMS)}

MODEL_PATH = Path("app/ml_model/cache/logistic_model.pkl")

def _head_to_head(db: Database, team_a: str, team_b: str) -> dict:
    wins_a = db.matches.count_documents({"team_a": team_a, "team_b": team_b, "result": "HOME_WIN"})
    wins_a += db.matches.count_documents({"team_a": team_b, "team_b": team_a, "result": "AWAY_WIN"})
    
    wins_b = db.matches.count_documents({"team_a": team_b, "team_b": team_a, "result": "HOME_WIN"})
    wins_b += db.matches.count_documents({"team_a": team_a, "team_b": team_b, "result": "AWAY_WIN"})
    
    draws = db.matches.count_documents({
        "$or": [
            {"team_a": team_a, "team_b": team_b},
            {"team_a": team_b, "team_b": team_a}
        ],
        "result": "DRAW"
    })
    return {"wins_a": wins_a, "wins_b": wins_b, "draws": draws}

def _form(db: Database, team: str) -> float:
    recent = list(db.matches.find(
        {"$or": [{"team_a": team}, {"team_b": team}]}
    ).sort("date", -1).limit(5))
    
    if not recent: return 0.5
    
    score = 0
    for match in recent:
        if match["team_a"] == team and match["result"] == "HOME_WIN": score += 3
        elif match["team_b"] == team and match["result"] == "AWAY_WIN": score += 3
        elif match["result"] == "DRAW": score += 1
    return score / (len(recent) * 3)

def _build_features(db: Database, team_a: str, team_b: str) -> list[float]:
    rank_diff = TEAM_RANKS.get(team_a, 5) - TEAM_RANKS.get(team_b, 5)
    h2h = _head_to_head(db, team_a, team_b)
    total_h2h = h2h["wins_a"] + h2h["wins_b"] + h2h["draws"]
    h2h_win_rate_a = h2h["wins_a"] / total_h2h if total_h2h > 0 else 0.5
    
    form_a = _form(db, team_a)
    form_b = _form(db, team_b)
    
    return [rank_diff, h2h_win_rate_a, form_a, form_b]

def train_model(db: Database):
    logger.info("Training ML model using MongoDB matches...")
    matches = list(db.matches.find().sort("date", -1).limit(2000))
    X, y = [], []
    for m in matches:
        if m["team_a"] not in TEAMS or m["team_b"] not in TEAMS: continue
        feat = _build_features(db, m["team_a"], m["team_b"])
        X.append(feat)
        if m["result"] == "HOME_WIN": y.append(0)
        elif m["result"] == "AWAY_WIN": y.append(1)
        else: y.append(2)
        
    if len(set(y)) < 2:
        logger.warning("Not enough variance to train.")
        return
        
    model = LogisticRegression()
    model.fit(X, y)
    MODEL_PATH.parent.mkdir(parents=True, exist_ok=True)
    joblib.dump(model, MODEL_PATH)

def predict_match(db: Database, team_a: str, team_b: str) -> dict:
    if MODEL_PATH.exists():
        model = joblib.load(MODEL_PATH)
        feat = np.array([_build_features(db, team_a, team_b)])
        probs = model.predict_proba(feat)[0]
        return {"win_a": float(probs[0]), "win_b": float(probs[1]), "draw": float(probs[2])}
        
    rank_a = TEAM_RANKS.get(team_a, 5)
    rank_b = TEAM_RANKS.get(team_b, 5)
    diff = rank_a - rank_b
    prob_a = max(0.1, min(0.9, 0.4 + diff * 0.05))
    prob_b = max(0.1, min(0.9, 0.4 - diff * 0.05))
    prob_draw = max(0.05, 1.0 - prob_a - prob_b)
    return {"win_a": prob_a, "win_b": prob_b, "draw": prob_draw}
