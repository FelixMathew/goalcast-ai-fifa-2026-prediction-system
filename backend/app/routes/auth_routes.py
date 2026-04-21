"""
Authentication routes — /register and /login.
"""
import logging
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, status
from pymongo.database import Database
from pymongo.errors import DuplicateKeyError

from app.database import get_db
from app.schemas import UserRegister, UserLogin, TokenResp, UserResp
from app.auth import get_password_hash, verify_password, create_access_token

logger = logging.getLogger(__name__)

router = APIRouter()

@router.post("/register", response_model=UserResp, status_code=status.HTTP_201_CREATED)
def register(user_in: UserRegister, db: Database = Depends(get_db)):
    # Convert email to lowercase so case doesn't bypass unique constraint
    email = user_in.email.lower()
    
    # Check manual existence before PyMongo error (cleaner UX on some drivers)
    if db.users.find_one({"$or": [{"email": email}, {"username": user_in.username}]}):
        raise HTTPException(status_code=400, detail="Username or Email already registered.")
        
    hashed_pw = get_password_hash(user_in.password)
    new_user = {
        "username": user_in.username,
        "email": email,
        "password_hash": hashed_pw,
        "created_at": datetime.now(timezone.utc)
    }
    
    try:
        res = db.users.insert_one(new_user)
        return UserResp(
            id=str(res.inserted_id),
            username=new_user["username"],
            email=new_user["email"],
            created_at=new_user["created_at"]
        )
    except DuplicateKeyError:
        raise HTTPException(status_code=400, detail="Username or Email already exists.")

@router.post("/login", response_model=TokenResp)
def login(user_in: UserLogin, db: Database = Depends(get_db)):
    email = user_in.email.lower()
    user = db.users.find_one({"email": email})
    
    if not user or not verify_password(user_in.password, user["password_hash"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
        
    access_token = create_access_token(data={"sub": user["username"]})
    return TokenResp(access_token=access_token)
