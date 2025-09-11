FROM python:3.11-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

# Paquetes del sistema (incluyo curl para que funcione tu healthcheck)
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential libpq-dev libjpeg-dev zlib1g-dev curl \
 && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# 👇 Como el Dockerfile está dentro de claudina_backend, copiamos directo
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Código del backend
COPY . .

# (Opcional) expone el puerto si querés
EXPOSE 8000
