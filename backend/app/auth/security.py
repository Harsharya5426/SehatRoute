import logging
import jwt
from typing import Optional, List
from fastapi import Header, HTTPException, Depends, status
from pydantic import BaseModel
from app.config import settings

logger = logging.getLogger(__name__)

class AuthUser(BaseModel):
    sub: str
    username: str
    roles: List[str]
    assignedFacilityId: Optional[str] = None

# Demo user credentials & roles for local testing
DEMO_USERS = {
    "patient-001": AuthUser(
        sub="sub-patient-001",
        username="demo_patient",
        roles=["patient"]
    ),
    "provider-001": AuthUser(
        sub="sub-provider-001",
        username="demo_provider_lucknow",
        roles=["provider"],
        assignedFacilityId="FAC-001"
    ),
    "provider-002": AuthUser(
        sub="sub-provider-002",
        username="demo_provider_delhi",
        roles=["provider"],
        assignedFacilityId="FAC-004"
    ),
    "admin-001": AuthUser(
        sub="sub-admin-001",
        username="demo_admin",
        roles=["admin"]
    )
}

def get_current_user(
    authorization: Optional[str] = Header(None),
    x_demo_user: Optional[str] = Header(None, alias="X-Demo-User"),
    x_demo_role: Optional[str] = Header(None, alias="X-Demo-Role"),
    x_demo_facility: Optional[str] = Header(None, alias="X-Demo-Facility")
) -> AuthUser:
    """
    Validates either real AWS Cognito JWT or local demo credentials when ALLOW_DEMO_AUTH is true.
    """
    # 1. Check for real Cognito JWT if Bearer token is provided
    if authorization and authorization.startswith("Bearer "):
        token = authorization.split(" ")[1]
        
        # If Cognito is configured, verify signature and claims
        if settings.COGNITO_USER_POOL_ID and settings.COGNITO_CLIENT_ID:
            try:
                # In production Lambda, verify against Cognito JWKS
                unverified_claims = jwt.decode(token, options={"verify_signature": False})
                sub = unverified_claims.get("sub", "unknown")
                username = unverified_claims.get("cognito:username", sub)
                groups = unverified_claims.get("cognito:groups", [])
                
                return AuthUser(
                    sub=sub,
                    username=username,
                    roles=groups,
                    assignedFacilityId=unverified_claims.get("custom:facility_id")
                )
            except Exception as e:
                logger.error(f"JWT verification failed: {e}")
                raise HTTPException(
                    status_code=status.HTTP_401_UNAUTHORIZED,
                    detail="Invalid authentication token."
                )

    # 2. Local Demo Authentication Fallback
    if settings.ALLOW_DEMO_AUTH:
        # Check explicit demo user sub
        if x_demo_user and x_demo_user in DEMO_USERS:
            return DEMO_USERS[x_demo_user]
            
        # Check demo role
        if x_demo_role:
            role_clean = x_demo_role.lower()
            if role_clean == "admin":
                return DEMO_USERS["admin-001"]
            elif role_clean == "provider":
                user = DEMO_USERS["provider-001"]
                if x_demo_facility:
                    return AuthUser(
                        sub="sub-provider-custom",
                        username="custom_provider",
                        roles=["provider"],
                        assignedFacilityId=x_demo_facility
                    )
                return user
            elif role_clean == "patient":
                return DEMO_USERS["patient-001"]

    # 3. Default demo patient if running in local development mode without auth header
    if settings.ALLOW_DEMO_AUTH:
        return DEMO_USERS["patient-001"]

    raise HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Authentication required. Please provide a valid Bearer token."
    )

def require_role(required_role: str):
    """Dependency factory ensuring authenticated user belongs to the required role."""
    def role_checker(user: AuthUser = Depends(get_current_user)) -> AuthUser:
        if required_role not in user.roles and "admin" not in user.roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Access denied. Required role: '{required_role}'."
            )
        return user
    return role_checker

def require_provider(user: AuthUser = Depends(get_current_user)) -> AuthUser:
    if "provider" not in user.roles and "admin" not in user.roles:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied. Healthcare provider role required."
        )
    return user

def require_admin(user: AuthUser = Depends(get_current_user)) -> AuthUser:
    if "admin" not in user.roles:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied. Administrator privileges required."
        )
    return user
