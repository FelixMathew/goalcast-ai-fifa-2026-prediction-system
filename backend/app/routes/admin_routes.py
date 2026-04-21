"""
Admin routes to trigger background dataset loads.
"""
import logging
from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks
from pymongo.database import Database

from app.database import get_db
from app.services.dataset_service import load_datasets
from app.ml_model.predictor import train_model

logger = logging.getLogger(__name__)
router = APIRouter()

@router.post("/load-datasets")
def trigger_dataset_load(
    background_tasks: BackgroundTasks,
    db: Database = Depends(get_db)
):
    """
    Queues a background task to fetch the Kaggle dataset directly to MongoDB.
    """
    background_tasks.add_task(load_datasets, db)
    return {"message": "Background dataset loading initiated."}

@router.post("/train-model")
def trigger_model_training(
    background_tasks: BackgroundTasks,
    db: Database = Depends(get_db)
):
    background_tasks.add_task(train_model, db)
    return {"message": "Background model training initiated."}

@router.get("/status")
def get_system_status(db: Database = Depends(get_db)):
    """
    Basic health and stats check for DB.
    """
    try:
        matches_count = db.matches.count_documents({})
        players_count = db.players.count_documents({})
        users_count = db.users.count_documents({})
        return {
            "status": "healthy",
            "matches_loaded": matches_count,
            "players_loaded": players_count,
            "users_count": users_count
        }
    except Exception as e:
        logger.error(f"Status check exception: {e}")
        return {"status": "error", "detail": str(e)}
