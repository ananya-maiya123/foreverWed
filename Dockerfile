# One image: builds the frontend, then serves it and the API from one address.
FROM node:22-slim AS frontend
WORKDIR /build
COPY frontend/package.json frontend/yarn.lock ./
RUN corepack enable && yarn install --frozen-lockfile --non-interactive
COPY frontend/ ./
# Empty URL = same address. No inline script, so the strict CSP can hold.
ENV REACT_APP_BACKEND_URL="" INLINE_RUNTIME_CHUNK=false GENERATE_SOURCEMAP=false
RUN yarn build

FROM python:3.13-slim
ENV PYTHONUNBUFFERED=1 PYTHONDONTWRITEBYTECODE=1 PORT=8000
WORKDIR /app
COPY backend/requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt
COPY backend/*.py ./
COPY --from=frontend /build/build ./static
RUN useradd --system --no-create-home app
USER app
EXPOSE 8000
HEALTHCHECK --interval=30s --timeout=6s --start-period=20s CMD python -c "import os,urllib.request as u;u.urlopen(f'http://127.0.0.1:{os.environ[\"PORT\"]}/api/health',timeout=5)"
# Proxy headers are handled by the app itself (TRUSTED_PROXY_HOPS).
CMD ["sh", "-c", "exec uvicorn server:app --host 0.0.0.0 --port ${PORT} --no-proxy-headers --no-server-header"]
