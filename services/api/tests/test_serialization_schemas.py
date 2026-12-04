"""
Unit tests to validate serialization schemas for auth/users/profiles endpoints.
Tests that schemas are correctly defined and no sensitive data is exposed.
"""

import pytest
from datetime import datetime
from services.core.models import (
    HealthResponse,
    AuthRegisterRequest,
    AuthRegisterResponse,
    LoginRequest,
    LoginResponse,
    UserResponse,
    UserWithProfile,
    ProfileResponse,
    MeResponse,
    UserRole,
)


class TestHealthResponse:
    """Test HealthResponse schema"""

    def test_health_response_creation(self):
        """Test that HealthResponse can be created with correct fields"""
        resp = HealthResponse(
            status="ok",
            service="Nexova API",
            version="1.0.0"
        )
        assert resp.status == "ok"
        assert resp.service == "Nexova API"
        assert resp.version == "1.0.0"

    def test_health_response_dict(self):
        """Test that HealthResponse serializes correctly"""
        resp = HealthResponse(
            status="ok",
            service="Nexova API",
            version="1.0.0"
        )
        data = resp.model_dump()
        assert data == {
            "status": "ok",
            "service": "Nexova API",
            "version": "1.0.0"
        }


class TestAuthRegisterRequest:
    """Test AuthRegisterRequest schema"""

    def test_valid_registration(self):
        """Test that valid email and password are accepted"""
        req = AuthRegisterRequest(
            email="user@example.com",
            password="securepassword123"
        )
        assert req.email == "user@example.com"
        assert req.password == "securepassword123"

    def test_password_too_short(self):
        """Test that password < 8 chars is rejected"""
        with pytest.raises(ValueError):
            AuthRegisterRequest(
                email="user@example.com",
                password="short"
            )

    def test_invalid_email(self):
        """Test that invalid email is rejected"""
        with pytest.raises(ValueError):
            AuthRegisterRequest(
                email="not-an-email",
                password="securepassword123"
            )


class TestAuthRegisterResponse:
    """Test AuthRegisterResponse schema"""

    def test_register_response_creation(self):
        """Test that AuthRegisterResponse is created correctly"""
        resp = AuthRegisterResponse(
            access_token="eyJhbGc...",
            expires_in=1800
        )
        assert resp.access_token == "eyJhbGc..."
        assert resp.token_type == "bearer"
        assert resp.expires_in == 1800

    def test_no_password_in_response(self):
        """Test that password is never in response"""
        resp = AuthRegisterResponse(
            access_token="eyJhbGc...",
            expires_in=1800
        )
        data = resp.model_dump()
        assert "password" not in data
        assert "hashed_password" not in data
        assert "email" not in data  # Auth responses should not expose email


class TestLoginResponse:
    """Test LoginResponse schema"""

    def test_login_response_creation(self):
        """Test that LoginResponse is created correctly"""
        resp = LoginResponse(
            access_token="eyJhbGc...",
            expires_in=1800
        )
        assert resp.access_token == "eyJhbGc..."
        assert resp.token_type == "bearer"
        assert resp.expires_in == 1800

    def test_no_sensitive_data_in_login_response(self):
        """Test that no sensitive data is exposed"""
        resp = LoginResponse(
            access_token="eyJhbGc...",
            expires_in=1800
        )
        data = resp.model_dump()
        assert "password" not in data
        assert "hashed_password" not in data
        assert "email" not in data  # Login response should not expose email


class TestUserResponse:
    """Test UserResponse schema"""

    def test_user_response_creation(self):
        """Test that UserResponse can be created"""
        resp = UserResponse(
            id="user-123",
            email="user@example.com",
            is_active=True,
            role=UserRole.USER,
            created_at="2026-12-04T10:00:00Z"
        )
        assert resp.id == "user-123"
        assert resp.email == "user@example.com"
        assert resp.role == UserRole.USER

    def test_no_password_in_user_response(self):
        """Test that password is never in UserResponse"""
        resp = UserResponse(
            id="user-123",
            email="user@example.com",
            is_active=True,
            role=UserRole.USER,
            created_at="2026-12-04T10:00:00Z"
        )
        data = resp.model_dump()
        assert "password" not in data
        assert "hashed_password" not in data


class TestProfileResponse:
    """Test ProfileResponse schema"""

    def test_profile_response_creation(self):
        """Test that ProfileResponse can be created"""
        resp = ProfileResponse(
            id="profile-123",
            user_id="user-123",
            name="John Doe",
            phone="+1234567890",
            address="123 Main St"
        )
        assert resp.id == "profile-123"
        assert resp.user_id == "user-123"
        assert resp.name == "John Doe"

    def test_profile_response_optional_fields(self):
        """Test that phone and address are optional"""
        resp = ProfileResponse(
            id="profile-123",
            user_id="user-123",
            name="John Doe"
        )
        assert resp.phone is None
        assert resp.address is None


class TestUserWithProfile:
    """Test UserWithProfile schema"""

    def test_user_with_profile_creation(self):
        """Test that UserWithProfile is created correctly"""
        profile = ProfileResponse(
            id="profile-123",
            user_id="user-123",
            name="John Doe"
        )
        resp = UserWithProfile(
            id="user-123",
            email="user@example.com",
            is_active=True,
            role=UserRole.USER,
            created_at="2026-12-04T10:00:00Z",
            profile=profile
        )
        assert resp.id == "user-123"
        assert resp.profile.name == "John Doe"

    def test_no_password_in_user_with_profile(self):
        """Test that password is never exposed in composite response"""
        resp = UserWithProfile(
            id="user-123",
            email="user@example.com",
            is_active=True,
            role=UserRole.USER,
            created_at="2026-12-04T10:00:00Z"
        )
        data = resp.model_dump()
        assert "password" not in data
        assert "hashed_password" not in data


class TestMeResponse:
    """Test MeResponse schema (authenticated user info)"""

    def test_me_response_creation(self):
        """Test that MeResponse can be created with email visible"""
        resp = MeResponse(
            email="user@example.com",
            role=UserRole.USER
        )
        assert resp.email == "user@example.com"
        # Email is visible in /me endpoint (self-view is safe)

    def test_me_response_with_profile(self):
        """Test that MeResponse can include profile"""
        profile = ProfileResponse(
            id="profile-123",
            user_id="user-123",
            name="John Doe"
        )
        resp = MeResponse(
            email="user@example.com",
            role=UserRole.USER,
            profile=profile
        )
        assert resp.profile.name == "John Doe"

    def test_no_password_in_me_response(self):
        """Test that password is never in /me response"""
        resp = MeResponse(
            email="user@example.com",
            role=UserRole.USER
        )
        data = resp.model_dump()
        assert "password" not in data
        assert "hashed_password" not in data


if __name__ == "__main__":
    pytest.main([__file__, "-v"])
