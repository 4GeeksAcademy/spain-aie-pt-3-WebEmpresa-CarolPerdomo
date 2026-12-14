# Use official Python image on Alpine
FROM python:3.14-alpine

WORKDIR /app

# Install system dependencies required for some Python packages
RUN apk add --no-cache \
    build-base \
    libffi-dev \
    openssl-dev \
    git

# Install uv package manager
RUN pip install --no-cache-dir uv

# Copy dependency files
COPY pyproject.toml uv.lock ./

# Install Python dependencies using uv
RUN uv pip install --system -r pyproject.toml

# Copy application code
COPY services/ ./services/
COPY packages/ ./packages/
COPY .env.example .env.example

WORKDIR /app/services

# Expose FastAPI port
EXPOSE 8000

# Default command: start Uvicorn with reload enabled
CMD ["uvicorn", "api.main:app", "--host", "0.0.0.0", "--port", "8000", "--reload"]
