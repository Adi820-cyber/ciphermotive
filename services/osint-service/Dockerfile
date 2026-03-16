FROM python:3.13-slim
WORKDIR /app

# Install shared internal package first for caching
COPY packages/shared-python-utils ./packages/shared-python-utils
RUN pip install --no-cache-dir ./packages/shared-python-utils

# Install service dependencies
COPY services/osint-service/pyproject.toml ./services/osint-service/
RUN pip install --no-cache-dir ./services/osint-service/

# Copy service source
COPY services/osint-service/src ./services/osint-service/src

# Set working directory to the service root for execution
WORKDIR /app/services/osint-service

EXPOSE 8005
CMD ["uvicorn", "osint_service.app:app", "--host", "0.0.0.0", "--port", "8005"]
