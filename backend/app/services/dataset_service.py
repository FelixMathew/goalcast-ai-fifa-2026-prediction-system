"""
Kaggle dataset downloader and database loader.
Handles:
  - martj42/international-football-results-from-1872-to-2017
  - davidcariboo/player-scores
"""
import logging
import os
import pandas as pd
from datetime import datetime, timezone
from pymongo.database import Database
import kagglehub
from kagglehub import KaggleDatasetAdapter

logger = logging.getLogger(__name__)

def load_datasets(db: Database) -> dict:
    """
    Main orchestrator for downloading and inserting Kaggle datasets into MongoDB collections.
    """
    logger.info("Starting background dataset pull...")
    results = {
        "matches_inserted": 0,
        "players_inserted": 0,
        "errors": []
    }
    
    try:
        # Load Matches using pandas adapter
        logger.info("Loading International Football Results dataset...")
        matches_df = kagglehub.load_dataset(
            KaggleDatasetAdapter.PANDAS,
            "martj42/international-football-results-from-1872-to-2017",
            "results.csv"
        )
        if not matches_df.empty:
            results["matches_inserted"] = persist_matches(db, matches_df)
    except Exception as e:
        logger.error(f"Error loading matches: {e}")
        results["errors"].append(str(e))
        
    try:
        # Load Player Scores
        logger.info("Loading Player Scores dataset...")
        players_df = kagglehub.load_dataset(
            KaggleDatasetAdapter.PANDAS,
            "davidcariboo/player-scores",
            "players.csv"
        )
        if not players_df.empty:
            results["players_inserted"] = persist_players(db, players_df)
    except Exception as e:
        logger.error(f"Error loading players: {e}")
        results["errors"].append(str(e))

    return results

def persist_matches(db: Database, df: pd.DataFrame) -> int:
    """
    Transforms Pandas DataFrame of match results and inserts into MongoDB matches collection.
    """
    # Create copy and clean memory
    local_df = df.copy()
    local_df.dropna(subset=['home_team', 'away_team', 'home_score', 'away_score', 'date'], inplace=True)
    local_df['date'] = pd.to_datetime(local_df['date'], errors='coerce')
    local_df.dropna(subset=['date'], inplace=True)
    
    # Calculate match result strictly as HOME_WIN, AWAY_WIN, DRAW
    def calc_result(row):
        if row['home_score'] > row['away_score']: return "HOME_WIN"
        elif row['home_score'] < row['away_score']: return "AWAY_WIN"
        return "DRAW"
        
    local_df['result'] = local_df.apply(calc_result, axis=1)
    
    records = []
    # Using iterrows to properly align the dict structures for MongoDB
    for _, row in local_df.iterrows():
        records.append({
            "team_a": row["home_team"],
            "team_b": row["away_team"],
            "date": row["date"],
            "tournament": str(row.get("tournament", "Unknown")),
            "result": row["result"],
            "score_a": int(row["home_score"]),
            "score_b": int(row["away_score"]),
        })

    if not records:
        return 0

    # Purge existing match history to avoid duplicates
    db.matches.delete_many({})
    
    # Batch insert into MongoDB
    res = db.matches.insert_many(records)
    logger.info(f"Inserted {len(res.inserted_ids)} matches into MongoDB.")
    return len(res.inserted_ids)

def persist_players(db: Database, df: pd.DataFrame) -> int:
    """
    Transforms Pandas DataFrame of players and inserts into MongoDB players collection.
    """
    local_df = df.copy()
    if 'name' not in local_df.columns or 'current_club_name' not in local_df.columns:
        return 0
        
    local_df.dropna(subset=['name', 'current_club_name'], inplace=True)
    
    records = []
    for _, row in local_df.iterrows():
        # Determine stats JSON mapping fallback safely
        try:
            stats = {
                "highest_market_value_in_eur": float(row.get("highest_market_value_in_eur", 0) or 0),
                "position": str(row.get("position", "")),
                "sub_position": str(row.get("sub_position", ""))
            }
        except:
            stats = {}

        player_rating = float(row.get("market_value_in_eur", 0) or 0) / 1_000_000  # Convert to simple normalized float rating

        records.append({
            "player_name": row["name"],
            "team": row["current_club_name"],
            "rating": player_rating,
            "stats": stats
        })

    if not records:
        return 0

    db.players.delete_many({})
    res = db.players.insert_many(records)
    logger.info(f"Inserted {len(res.inserted_ids)} players into MongoDB.")
    return len(res.inserted_ids)
