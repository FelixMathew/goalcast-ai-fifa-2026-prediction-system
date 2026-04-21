"""
FastAPI dependencies — JWT middleware and current-user extractor.
"""
import logging
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pymongo.database import Database
from jose import JWTError, jwt
from bson import ObjectId

from app.database import get_db
from app.config import get_settings
from app.schemas import UserResp

logger = logging.getLogger(__name__)

security = HTTPBearer()
settings = get_settings()

def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Database = Depends(get_db)
) -> UserResp:
    """
    Validates JWT token from the Authorization header and returns the user object from MongoDB.
    """
    token = credentials.credentials
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    
    try:
        payload = jwt.decode(token, settings.JWT_SECRET_KEY, algorithms=[settings.JWT_ALGORITHM])
        username: str | None = payload.get("sub")
        if username is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception

    user = db.users.find_one({"username": username})
    if user is None:
        raise HTTPException(status_code=404, detail="User not found")
    
    return UserResp(
        id=str(user["_id"]),
        username=user["username"],
        email=user["email"],
        created_at=user.get("created_at")
    )
