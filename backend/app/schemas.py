"""
Pydantic v2 request / response schemas.
"""
from datetime import datetime
from typing import Optional
from pydantic import BaseModel, EmailStr, Field, field_validator


# ─────────────────────────────────────────────────────────────────────────────
# Auth
# ─────────────────────────────────────────────────────────────────────────────

class RegisterRequest(BaseModel):
    username: str = Field(..., min_length=3, max_length=80)
    email: EmailStr
    password: str = Field(..., min_length=8, max_length=128)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=1)


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user_id: int
    username: str


class UserResponse(BaseModel):
    id: int
    username: str
    email: str
    created_at: datetime

    model_config = {"from_attributes": True}


# ─────────────────────────────────────────────────────────────────────────────
# Teams
# ─────────────────────────────────────────────────────────────────────────────

class TeamResponse(BaseModel):
    code: str
    name: str
    flag: str
    rank: int
    rating: float
    goals_for: int
    goals_against: int
    form: list[str]


# ─────────────────────────────────────────────────────────────────────────────
# Predictions
# ─────────────────────────────────────────────────────────────────────────────

class PredictRequest(BaseModel):
    team_a: str = Field(..., description="3-letter ISO team code, e.g. ARG")
    team_b: str = Field(..., description="3-letter ISO team code, e.g. FRA")
    stage: Optional[str] = Field("Group", description="Group | Knockout | Final")
    venue: Optional[str] = Field("Neutral", description="Home | Away | Neutral")

    @field_validator("team_a", "team_b")
    @classmethod
    def upper_code(cls, v: str) -> str:
        return v.strip().upper()


class PredictResponse(BaseModel):
    team_a: str
    team_b: str
    predicted_result: str          # "team_a" | "team_b" | "draw"
    probability_team_a: float
    probability_draw: float
    probability_team_b: float
    model_version: str = "v1"
    stage: str
    venue: str


class PredictionRecord(BaseModel):
    id: int
    team_a: str
    team_b: str
    stage: Optional[str]
    venue: Optional[str]
    predicted_result: str
    probability_team_a: float
    probability_draw: float
    probability_team_b: float
    model_version: Optional[str]
    created_at: datetime

    model_config = {"from_attributes": True}


# ─────────────────────────────────────────────────────────────────────────────
# Matches (from dataset)
# ─────────────────────────────────────────────────────────────────────────────

class MatchResponse(BaseModel):
    id: int
    team_a: str
    team_b: str
    date: Optional[datetime]
    tournament: Optional[str]
    result: Optional[str]

    model_config = {"from_attributes": True}


# ─────────────────────────────────────────────────────────────────────────────
# Players (from dataset)
# ─────────────────────────────────────────────────────────────────────────────

class PlayerResponse(BaseModel):
    id: int
    player_name: str
    team: Optional[str]
    position: Optional[str]
    rating: Optional[float]
    goals: Optional[float]
    assists: Optional[float]
    appearances: Optional[int]

    model_config = {"from_attributes": True}


# ─────────────────────────────────────────────────────────────────────────────
# Generic
# ─────────────────────────────────────────────────────────────────────────────

class MessageResponse(BaseModel):
    message: str
