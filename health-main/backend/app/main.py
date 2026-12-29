from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database.connection import get_database

from app.api.auth import router as auth_router
from app.api.health import router as health_router
from app.api.dashboard import router as dashboard_router
from app.api.users import router as users_router
from app.api.prediction import router as prediction_router
from app.api.whatif_router import router as whatif_router





app = FastAPI(
    title="Health AI API",
    version="1.0.0"
)


# ============================================================
# CORS
# ============================================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5174",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ============================================================
# ROUTERS
# ============================================================

app.include_router(auth_router)
app.include_router(health_router)
app.include_router(users_router)
app.include_router(dashboard_router)
app.include_router(prediction_router)
app.include_router(whatif_router)


# ============================================================
# ROOT
# ============================================================

@app.get("/")
async def root():
    return {
        "message": "Health AI Backend Running Successfully"
    }


# ============================================================
# DATABASE HEALTH CHECK
# ============================================================

@app.get("/health")
async def health_check():

    db = get_database()

    collections = await db.list_collection_names()

    return {
        "status": "Connected",
        "database": db.name,
        "collections": collections
    }