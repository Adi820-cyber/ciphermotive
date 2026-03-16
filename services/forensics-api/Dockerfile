FROM python:3.12-slim

WORKDIR /app

# Install uv for fast dependency management
RUN pip install uv

# Copy project specification
COPY pyproject.toml .

# Install dependencies (ignoring the app itself for caching)
RUN uv pip install --system -e .

# Copy application code
COPY src/ ./src/

ENV PYTHONPATH=/app/src
ENV PORT=8000

# Start ASGI application (FastAPI + Socket.IO)
CMD ["uvicorn", "forensics_api.app:app", "--host", "0.0.0.0", "--port", "8000"]
