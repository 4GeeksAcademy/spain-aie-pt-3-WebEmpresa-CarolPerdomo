from fastapi import FastAPI, Request, Header
from fastapi.middleware.cors import CORSMiddleware
from routes.suppliers import router as suppliers_router
from models import ProductCategory, SupplierStatus
from database import seed_suppliers
from pydantic import BaseModel
import jwt
import os
from datetime import datetime, timedelta

app = FastAPI(
    title="Supplier Management API",
    description="API for managing company suppliers",
    version="1.0.0"
)

# Enable CORS for frontend access
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Secret key for JWT (in production, use environment variable)
SECRET_KEY = os.getenv("SECRET_KEY", "replace-with-a-random-secret-of-at-least-32-characters")


class LoginRequest(BaseModel):
    email: str
    password: str


class UserResponse(BaseModel):
    id: int
    email: str
    name: str
    role: str


@app.on_event("startup")
async def startup_event():
    """Initialize database on startup"""
    seed_suppliers()


@app.get("/", tags=["Health"])
async def root():
    """Health check endpoint"""
    return {"message": "Supplier Management API is running", "status": "ok"}


@app.get("/health", tags=["Health"])
async def health():
    """Health check endpoint"""
    return {"status": "healthy", "environment": "production", "version": "1.0.0"}


# Auth endpoints (mock for demo)
@app.post("/auth/login", tags=["Auth"])
async def login(request: LoginRequest):
    """Mock login endpoint - accepts any email/password"""
    # In production, validate against database
    if not request.email or not request.password:
        return {"detail": "Email and password required"}, 400
    
    # Create mock JWT token
    payload = {
        "sub": request.email,
        "email": request.email,
        "exp": datetime.utcnow() + timedelta(hours=24)
    }
    token = jwt.encode(payload, SECRET_KEY, algorithm="HS256")
    
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": 1,
            "email": request.email,
            "name": "Demo User",
            "role": "admin"
        }
    }


@app.get("/users/me", tags=["Auth"])
async def get_current_user(authorization: str = Header(None)):
    """Get current authenticated user"""
    if not authorization or not authorization.startswith("Bearer "):
        return {"detail": "Missing or invalid token"}, 401
    
    token = authorization.replace("Bearer ", "")
    
    try:
        # Validate JWT token
        payload = jwt.decode(token, SECRET_KEY, algorithms=["HS256"])
        email = payload.get("email")
        
        return {
            "id": 1,
            "email": email or "demo@nexova.com",
            "name": "Demo User",
            "role": "admin"
        }
    except jwt.ExpiredSignatureError:
        return {"detail": "Token expired"}, 401
    except jwt.InvalidTokenError:
        return {"detail": "Invalid token"}, 401


# Include suppliers router
app.include_router(suppliers_router)


@app.get("/suppliers/categories/list", response_model=list, tags=["Reference"])
async def get_categories():
    """Get list of valid product categories"""
    return [category.value for category in ProductCategory]


@app.get("/suppliers/status/list", response_model=list, tags=["Reference"])
async def get_statuses():
    """Get list of valid supplier statuses"""
    return [status.value for status in SupplierStatus]


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
