FROM python:3.11-slim

WORKDIR /app

RUN pip install --no-cache-dir redis structlog

COPY src/ /app/src/

ENTRYPOINT ["python", "src/ingest.py"]
