FROM python:3.13-slim
WORKDIR /app

# Install shared internal package first for caching
COPY packages/shared-python-utils ./packages/shared-python-utils
RUN pip install --no-cache-dir ./packages/shared-python-utils

# Install service dependencies
COPY services/address-service/pyproject.toml ./services/address-service/
RUN pip install --no-cache-dir ./services/address-service/

# Copy service source
COPY services/address-service/src ./services/address-service/src

# Set working directory to the service root for execution
WORKDIR /app/services/address-service

EXPOSE 8001
CMD ["uvicorn", "address_service.app:app", "--host", "0.0.0.0", "--port", "8001"]
