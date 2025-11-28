# Otaku Atlas Web App

A lightweight Express + vanilla JS site to explore the Animelist MongoDB dataset.  
It provides REST APIs for search/top stats and a modern single-page UI.

## Prerequisites

- Node.js 18+
- MongoDB server with the dataset imported into the `animelist` database

## Setup

```bash
cd /Users/bilalrahaoui/Desktop/mongo
cp env.sample .env          # update the URI/DB name if needed
npm install                 # install server + client deps
npm run dev                 # starts Express + serves /public
```

The server runs on `http://localhost:4000` by default (configurable via `.env`).

## Available Endpoints

| Endpoint | Description |
| --- | --- |
| `GET /api/stats` | Dataset stats + top genres |
| `GET /api/animes/search` | Search with `q`, `genre`, `minYear`, `maxYear`, `limit` |
| `GET /api/animes/top` | Highest rated anime |
| `GET /api/animes/:id` | Single anime document |

## Frontend Features

- Instant search with title/genre/year filters
- Top genres chips (auto-populated from API)
- Highest-rated grid
- Responsive layout with modern styling

## Notes

- The dataset must exist in MongoDB with collections `animes` and `ratings`.
- If you use a non-local Mongo instance, update `MONGODB_URI` in `.env`.

