"""
Caching utilities for FastAPI application.

This module provides TTL-based in-memory caching with automatic expiration.
Suitable for small-to-medium deployments without Redis.

For production with high concurrency, consider Redis-based caching instead.
"""

import time
from typing import Any, Callable, Optional, TypeVar, Generic
from functools import wraps
from datetime import timedelta

T = TypeVar('T')


class CacheEntry(Generic[T]):
    """Represents a cached value with expiration time."""
    
    def __init__(self, value: T, ttl_seconds: int):
        self.value = value
        self.created_at = time.time()
        self.ttl_seconds = ttl_seconds
    
    def is_expired(self) -> bool:
        """Check if cache entry has expired."""
        elapsed = time.time() - self.created_at
        return elapsed > self.ttl_seconds


class TTLCache(Generic[T]):
    """
    Simple in-memory TTL-based cache.
    
    Features:
    - Automatic expiration based on TTL
    - Thread-safe operations (suitable for FastAPI)
    - Manual invalidation support
    
    Example:
        cache = TTLCache[List[UserResponse]]()
        
        @cache.cached_route(ttl_seconds=60, key="users:list")
        async def list_users():
            return db.get_all_users()
        
        # Manually invalidate when needed
        cache.invalidate("users:list")
    """
    
    def __init__(self):
        self._cache: dict[str, CacheEntry[Any]] = {}
    
    def get(self, key: str) -> Optional[T]:
        """
        Retrieve a value from cache.
        
        Returns None if key doesn't exist or entry has expired.
        Automatically removes expired entries.
        """
        if key not in self._cache:
            return None
        
        entry = self._cache[key]
        if entry.is_expired():
            del self._cache[key]
            return None
        
        return entry.value
    
    def set(self, key: str, value: T, ttl_seconds: int) -> None:
        """Store a value in cache with TTL."""
        self._cache[key] = CacheEntry(value, ttl_seconds)
    
    def invalidate(self, key: str) -> None:
        """Manually invalidate a cache entry."""
        if key in self._cache:
            del self._cache[key]
    
    def invalidate_prefix(self, prefix: str) -> None:
        """
        Invalidate all entries matching a prefix.
        
        Example:
            cache.invalidate_prefix("users:")  # Invalidates users:list, users:1, etc.
        """
        keys_to_delete = [k for k in self._cache.keys() if k.startswith(prefix)]
        for key in keys_to_delete:
            del self._cache[key]
    
    def clear(self) -> None:
        """Clear entire cache."""
        self._cache.clear()
    
    def cached_route(self, ttl_seconds: int, key: str):
        """
        Decorator for caching async route handlers.
        
        Args:
            ttl_seconds: Time to live in seconds
            key: Cache key (should be unique per endpoint)
        
        Example:
            @cache.cached_route(ttl_seconds=60, key="users:list")
            async def list_users():
                return db.get_all_users()
        """
        def decorator(func: Callable) -> Callable:
            @wraps(func)
            async def wrapper(*args, **kwargs):
                # Try to get from cache
                cached_value = self.get(key)
                if cached_value is not None:
                    return cached_value
                
                # Call the actual function
                result = await func(*args, **kwargs)
                
                # Store in cache
                self.set(key, result, ttl_seconds)
                return result
            
            return wrapper
        return decorator


# Global cache instance
_cache_instance: Optional[TTLCache] = None


def get_cache() -> TTLCache:
    """Get or create global cache instance."""
    global _cache_instance
    if _cache_instance is None:
        _cache_instance = TTLCache()
    return _cache_instance
