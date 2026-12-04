from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from services.auth.routes import router as auth_router
from services.users.routes import router as users_router
from services.profiles.routes import router as profiles_router
from services.core.models import HealthResponse
from services.core.cache import get_cache
from services.core.config import settings


def create_app():
    """Create and configure the FastAPI application"""
    app = FastAPI(
        title="Nexova API",
        description="Authentication and user management API for Nexova",
        version="1.0.0"
    )
    
    # CORS middleware
    app.add_middleware(
        CORSMiddleware,
        allow_origins=["*"],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )
    
    # Include routers
    app.include_router(auth_router)
    app.include_router(users_router)
    app.include_router(profiles_router)
    
    # Get cache instance
    cache = get_cache()
    
    # Health check endpoint
    @app.get("/health", response_model=HealthResponse)
    async def health_check() -> HealthResponse:
        """
        Health check endpoint.
        
        **Caching Strategy:**
        - Cached for 10 seconds
        - Cache key: "health:status"
        - TTL: 10s (monitoring tools are tolerant of 10s delay)
        - Invalidation: TTL-based only (no invalidation on write)
        - Rationale: Health status rarely changes and is checked frequently by monitoring systems
        
        Returns:
            HealthResponse with status and version
        """
        cache_key = "health:status"
        
        # Try to get from cache
        cached_response = cache.get(cache_key)
        if cached_response is not None:
            return cached_response
        
        # Create response
        response = HealthResponse(
            status="ok",
            service="Nexova API",
            version="1.0.0"
        )
        
        # Cache for 10 seconds
        cache.set(cache_key, response, ttl_seconds=10)
        return response
    
    return app


app = create_app()


if __name__ == "__main__":
    import uvicorn
    
    uvicorn.run(
        app,
        host=settings.API_HOST,
        port=settings.API_PORT
    )
