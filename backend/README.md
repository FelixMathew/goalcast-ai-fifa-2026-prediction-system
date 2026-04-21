# FIFA World Cup 2026 — Match Prediction Backend

FastAPI backend powering the FIFA 2026 AI Prediction web app.

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | FastAPI + Uvicorn |
| ORM | SQLAlchemy 2.x |
| Database | MySQL (or PostgreSQL) |
| Auth | JWT (python-jose) + bcrypt (passlib) |
| ML | scikit-learn LogisticRegression |
| Data | KaggleHub + Pandas |
| Validation | Pydantic v2 |

---

## Project Structure

```
backend/
├── app/
│   ├── __init__.py
│   ├── main.py            ← FastAPI app, CORS, lifespan
│   ├── config.py          ← Settings (pydantic-settings, reads .env)
│   ├── database.py        ← SQLAlchemy engine + session
│   ├── models.py          ← ORM models: User, Match, Player, Prediction
│   ├── schemas.py         ← Pydantic request/response schemas
│   ├── auth.py            ← bcrypt + JWT helpers
│   ├── dependencies.py    ← get_current_user FastAPI dependency
│   ├── routes/
│   │   ├── auth_routes.py       POST /register, POST /login
│   │   ├── teams_routes.py      GET  /teams
│   │   ├── prediction_routes.py POST /predict, GET /user/predictions
│   │   ├── user_routes.py       GET  /user/me, GET /user/stats
│   │   ├── match_routes.py      GET  /matches, /matches/h2h
│   │   ├── player_routes.py     GET  /players
│   │   └── admin_routes.py      POST /admin/load-datasets, /admin/train-model
│   ├── services/
│   │   └── dataset_service.py   ← Kaggle download + Pandas preprocessing + DB persistence
│   └── ml_model/
│       └── predictor.py         ← Feature engineering + LogisticRegression + rule-based fallback
├── schema.sql             ← Reference MySQL DDL
├── requirements.txt
├── setup.py               ← One-command venv + install script
└── .env.example           ← Copy to .env and fill in your values
```

---

## Quick Start

### 1. Run setup

```powershell
cd backend
python setup.py
```

### 2. Configure `.env`

```
DATABASE_URL=mysql+pymysql://root:yourpassword@localhost:3306/worldcup_db
JWT_SECRET_KEY=replace-with-a-long-random-string
KAGGLE_USERNAME=your_kaggle_username
KAGGLE_KEY=your_kaggle_api_key
ALLOWED_ORIGINS=http://localhost:5173
```

### 3. Create the database (MySQL)

```sql
CREATE DATABASE worldcup_db CHARACTER SET utf8mb4;
```
*(Or run `schema.sql` — SQLAlchemy will also auto-create tables on startup.)*

### 4. Start the server

```powershell
.venv\Scripts\activate        # Windows
source .venv/bin/activate     # Mac/Linux

uvicorn app.main:app --reload --port 8000
```

Open **http://localhost:8000/docs** for the interactive Swagger UI.

---

## API Reference

### Auth

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/register` | ❌ | Create a new account |
| POST | `/login` | ❌ | Get a JWT access token |

### Teams

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/teams` | ❌ | List all World Cup 2026 teams |

### Predictions

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/predict` | ✅ | Run a match prediction + save it |
| GET | `/user/predictions` | ✅ | Get your prediction history |

### Data

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/matches` | ❌ | Browse historical matches |
| GET | `/matches/h2h` | ❌ | Head-to-head stats |
| GET | `/players` | ❌ | Browse player stats |

### Admin

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/admin/load-datasets` | ✅ | Download Kaggle data → DB |
| POST | `/admin/train-model` | ✅ | Retrain ML model |
| GET | `/admin/status` | ✅ | DB row counts |

---

## Loading Kaggle Datasets

1. Set `KAGGLE_USERNAME` and `KAGGLE_KEY` in `.env`
2. Start the server
3. Log in to get a JWT token
4. Call `POST /admin/load-datasets` — runs in background (~1-2 min)
5. Optionally call `POST /admin/train-model` to train the ML model on real data

Datasets used:
- [`martj42/international-football-results-from-1872-to-2017`](https://www.kaggle.com/datasets/martj42/international-football-results-from-1872-to-2017)
- [`davidcariboo/player-scores`](https://www.kaggle.com/datasets/davidcariboo/player-scores)

---

## Prediction Model

**Without data (default):** Rule-based deterministic model using FIFA rank, form (last 5 games), and attack/defence ratings.

**With Kaggle data:** Logistic Regression trained on 40 000+ historical results. Features include rank score, form score, composite rating, goals for/against, venue advantage, stage, and head-to-head history. Model is cached to `app/ml_model/_model_cache.pkl`.

---

## Security Notes

- Passwords are always hashed with **bcrypt** (cost factor 12) — never stored in plain text
- JWTs are signed with **HS256** — change `JWT_SECRET_KEY` in production
- All mutation endpoints require a valid Bearer token
- CORS is restricted to origins listed in `ALLOWED_ORIGINS`
