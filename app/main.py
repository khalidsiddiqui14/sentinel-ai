from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.init_db import init_db
from app.api.auth import router as auth_router
from app.api.users import router as users_router
from app.api.projects import router as projects_router
from app.api.scans import router as scans_router
from app.api.dashboard import router as dashboard_router
from app.api.ai_analysis import router as ai_analysis_router
from app.api.rag import router as rag_router
from app.api.agents import router as agents_router
from app.api.agent_reports import router as agent_reports_router
from app.api.findings import router as findings_router

# DB tables bana de - Render pe har baar kaam aayega
init_db()

app = FastAPI(
    title="SentinelAI",
    description="Agentic AI-powered Software Security & Reliability Platform",
    version="1.0.0"
)

# CORS - Local + Live dono ko allow karo
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "https://sentinel-ai-frontend-rbsv.onrender.com",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(users_router)
app.include_router(projects_router)
app.include_router(scans_router)
app.include_router(dashboard_router)
app.include_router(ai_analysis_router)
app.include_router(rag_router)
app.include_router(agents_router)
app.include_router(agent_reports_router)
app.include_router(findings_router)

@app.get("/")
def root():
    return {
        "message": "Welcome to SentinelAI",
        "status": "running"
    }

@app.get("/health")
def health_check():
    return {"status": "healthy"}