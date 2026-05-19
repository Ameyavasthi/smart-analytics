from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import upload, analysis
from database import init_db

app = FastAPI(
    title="Smart Data Analytics Dashboard API",
    description="Upload CSV datasets and get automatic insights, KPIs, and visualizations.",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:3000",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
async def startup_event():
    init_db()


app.include_router(upload.router, tags=["Upload"])
app.include_router(analysis.router, tags=["Analysis"])


@app.get("/", tags=["Health"])
def root():
    return {
        "message": "Smart Data Analytics Dashboard API",
        "version": "1.0.0",
        "status": "running",
        "docs": "/docs",
    }


@app.get("/health", tags=["Health"])
def health():
    return {"status": "healthy"}
