FROM python:3.13-slim
WORKDIR /app

# Install shared internal package first for caching
COPY packages/shared-python-utils ./packages/shared-python-utils
RUN pip install --no-cache-dir ./packages/shared-python-utils

# Install service dependencies
COPY services/risk-engine/pyproject.toml ./services/risk-engine/
RUN pip install --no-cache-dir ./services/risk-engine/

# Copy service source
COPY services/risk-engine/src ./services/risk-engine/src

# Set working directory to the service root for execution
WORKDIR /app/services/risk-engine

EXPOSE 8003
CMD ["uvicorn", "risk_engine.app:app", "--host", "0.0.0.0", "--port", "8003"]
