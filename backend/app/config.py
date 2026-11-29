import os
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    DATA_MODE: str = os.getenv("DATA_MODE", "SIMULATED")
    ENVIRONMENT: str = os.getenv("ENVIRONMENT", "development")
    AWS_REGION: str = os.getenv("AWS_REGION", "ap-south-1")
    
    # DynamoDB Configuration
    USE_AWS_DYNAMODB: bool = os.getenv("USE_AWS_DYNAMODB", "false").lower() == "true"
    DYNAMODB_TABLE_FACILITIES: str = os.getenv("DYNAMODB_TABLE_FACILITIES", "sehatroute-dev-facilities")
    DYNAMODB_TABLE_SERVICES: str = os.getenv("DYNAMODB_TABLE_SERVICES", "sehatroute-dev-services")
    DYNAMODB_TABLE_REPORTS: str = os.getenv("DYNAMODB_TABLE_REPORTS", "sehatroute-dev-reports")
    DYNAMODB_TABLE_JOURNEYS: str = os.getenv("DYNAMODB_TABLE_JOURNEYS", "sehatroute-dev-journeys")
    DYNAMODB_TABLE_REFERRALS: str = os.getenv("DYNAMODB_TABLE_REFERRALS", "sehatroute-dev-referrals")
    DYNAMODB_TABLE_EVENTS: str = os.getenv("DYNAMODB_TABLE_EVENTS", "sehatroute-dev-events")
    
    # Authentication & Cognito
    COGNITO_USER_POOL_ID: str = os.getenv("COGNITO_USER_POOL_ID", "")
    COGNITO_CLIENT_ID: str = os.getenv("COGNITO_CLIENT_ID", "")
    ALLOW_DEMO_AUTH: bool = os.getenv("ALLOW_DEMO_AUTH", "true").lower() == "true"
    
    # Amazon Bedrock
    BEDROCK_ENABLED: bool = os.getenv("BEDROCK_ENABLED", "false").lower() == "true"
    BEDROCK_MODEL_ID: str = os.getenv("BEDROCK_MODEL_ID", "apac.amazon.nova-lite-v1:0")
    
    # S3
    S3_ATTACHMENT_BUCKET: str = os.getenv("S3_ATTACHMENT_BUCKET", "sehatroute-dev-referral-docs")
    
    # CORS
    CORS_ORIGINS: str = os.getenv("CORS_ORIGINS", "http://localhost:5173,http://localhost:3000")

    class Config:
        env_file = ".env"
        extra = "ignore"

settings = Settings()
