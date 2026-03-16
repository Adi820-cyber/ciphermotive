FROM python:3.13-slim
WORKDIR /app

# Install shared internal package first for caching
COPY packages/shared-python-utils ./packages/shared-python-utils
RUN pip install --no-cache-dir ./packages/shared-python-utils

# Install service dependencies
COPY services/analytics-service/pyproject.toml ./services/analytics-service/
RUN pip install --no-cache-dir ./services/analytics-service/

# Copy service source
COPY services/analytics-service/src ./services/analytics-service/src

# Set working directory to the service root for execution
WORKDIR /app/services/analytics-service

EXPOSE 8006
CMD ["uvicorn", "analytics_service.app:app", "--host", "0.0.0.0", "--port", "8006"]
