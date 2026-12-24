# ForeverBegins

Wedding invitation websites: a React frontend, a FastAPI backend and MongoDB.

- Deploying: [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)
- Settings: [backend/.env.example](backend/.env.example), [frontend/.env.example](frontend/.env.example)

## Run it locally

You need Python 3.13, Node 22 and a local MongoDB. Copy each `.env.example` to `.env`, fill it in
(set `REACT_APP_BACKEND_URL=http://localhost:8001`), then:

```bash
cd backend && pip install -r requirements-dev.txt && uvicorn server:app --port 8001
```

```bash
cd frontend && yarn install && yarn start
```

## Tests

They start their own server with a temporary database and fake payment and email services.

```bash
cd backend && pytest tests
```
