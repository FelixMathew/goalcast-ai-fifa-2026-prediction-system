"""
MongoDB connection and database dependency.
"""
import logging
from pymongo import MongoClient
from pymongo.errors import ConnectionFailure

from app.config import get_settings

logger = logging.getLogger(__name__)

settings = get_settings()

# Initialize MongoClient globally
try:
    client: MongoClient = MongoClient(settings.MONGODB_URL, serverSelectionTimeoutMS=5000)
    # Validate connection quickly:
    client.admin.command('ping')
    logger.info("Successfully connected to MongoDB.")
except ConnectionFailure as e:
    logger.error("Could not connect to MongoDB: %s", e)
except Exception as e:
    logger.error("Error setting up MongoClient: %s", e)

# The default database instance
db = client[settings.MONGODB_NAME]

def get_db():
    """FastAPI dependency: return the MongoDB database instance."""
    yield db

def create_tables() -> None:
    """Ensure essential indexes exist for the NoSQL collections."""
    logger.info("Verifying MongoDB indexes...")
    try:
        # Users collection indexes
        db.users.create_index("username", unique=True)
        db.users.create_index("email", unique=True)
        
        # Matches indexes
        db.matches.create_index("team_a")
        db.matches.create_index("team_b")
        db.matches.create_index("date")
        
        # Players indexes
        db.players.create_index("player_name")
        db.players.create_index("team")
        
        # Predictions indexes
        db.predictions.create_index("user_id")
        
        logger.info("MongoDB indexes verified successfully.")
    except Exception as e:
        logger.error("Could not create indexes: %s", e)
