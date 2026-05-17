# Hackathon Backend Starter

A lightweight backend starter for a hackathon demo.

## What it does

- `GET /health` for a quick status check
- `GET /projects` and `POST /projects` for project tracking
- `GET /teams` and `POST /teams` for team management
- Zero external dependencies

## Run it

```bash
npm start
```

Then open:

- `http://localhost:3000/`
- `http://localhost:3000/health`

## Example requests

Create a project:

```bash
curl -X POST http://localhost:3000/projects ^
  -H "Content-Type: application/json" ^
  -d "{\"name\":\"EcoTrack\",\"description\":\"Track sustainability goals\",\"status\":\"active\"}"
```

Create a team:

```bash
curl -X POST http://localhost:3000/teams ^
  -H "Content-Type: application/json" ^
  -d "{\"name\":\"Team Rocket\",\"members\":[\"Sam\",\"Priya\"]}"
```
