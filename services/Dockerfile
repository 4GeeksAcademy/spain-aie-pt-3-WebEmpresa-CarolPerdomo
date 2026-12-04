FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

WORKDIR /app
RUN pip install --no-cache-dir uv

COPY api/pyproject.toml api/uv.lock /app/services/api/
RUN uv export \
      --project /app/services/api \
      --locked \
      --no-dev \
      --no-emit-project \
      --format requirements-txt \
      --output-file /tmp/requirements.txt \
    && uv pip install --system -r /tmp/requirements.txt \
    && rm /tmp/requirements.txt

COPY api/ /app/services/api/
COPY --from=shared . /app/packages/shared/python/

ENV PYTHONPATH=/app/services/api:/app/packages/shared/python

WORKDIR /app/services/api
EXPOSE 8000

CMD ["uvicorn", "nexova_suppliers.main:app", "--host", "0.0.0.0", "--port", "8000", "--reload", "--reload-dir", "/app/services/api/nexova_suppliers", "--reload-dir", "/app/packages/shared/python/nexova_shared"]
