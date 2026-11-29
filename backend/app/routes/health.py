from fastapi import APIRouter
from app.config import settings

router = APIRouter()

@router.get("/health")
def health_check():
    return {
        "status": "ok",
        "service": "sehatroute-api",
        "dataMode": settings.DATA_MODE,
        "region": settings.AWS_REGION,
        "bedrockEnabled": settings.BEDROCK_ENABLED,
        "environment": settings.ENVIRONMENT
    }
