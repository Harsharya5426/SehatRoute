import logging
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from mangum import Mangum
from app.config import settings
from app.routes import health, search, provider, journeys, admin

# Setup logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("sehatroute")

app = FastAPI(
    title="SehatRoute API",
    description="AI-assisted healthcare availability discovery and journey coordination platform (Simulated Demo)",
    version="1.0.0"
)

# Configure CORS
origins = [origin.strip() for origin in settings.CORS_ORIGINS.split(",") if origin.strip()]
if not origins:
    origins = ["*"]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins if origins != ["*"] else ["*"],
    allow_credentials=True if origins != ["*"] else False,
    allow_methods=["GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["*"],
)

# Mount Routes under /api/v1
app.include_router(health.router, prefix="/api/v1", tags=["Health"])
app.include_router(search.router, prefix="/api/v1", tags=["Search"])
app.include_router(provider.router, prefix="/api/v1", tags=["Provider"])
app.include_router(journeys.router, prefix="/api/v1", tags=["Journeys"])
app.include_router(admin.router, prefix="/api/v1", tags=["Admin"])

# Also mount /health directly at root for load balancers / monitoring
app.include_router(health.router, tags=["Health"])

@app.on_event("startup")
def startup_event():
    logger.info("Initializing SehatRoute API...")
    # Load synthetic seed dataset automatically
    from app.seed.seed_data import seed_database
    seed_database()
    logger.info("SehatRoute initialized successfully with synthetic seed data.")

# AWS Lambda entrypoint via Mangum
handler = Mangum(app)
