const path = require('path');
const express = require('express');
const cors = require('cors');
const { MongoClient } = require('mongodb');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const app = express();
const PORT = process.env.PORT || 4000;
const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/animelist';
const dbName = process.env.MONGODB_DB || 'animelist';

let db;
let client;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

async function connectDB() {
  if (db) {
    return db;
  }

  client = new MongoClient(uri);
  await client.connect();
  db = client.db(dbName);
  console.log(`Connected to MongoDB ${dbName}`);
  return db;
}

function buildSearchQuery({ q, genre, minYear, maxYear }) {
  const query = {};
  if (q) {
    query.title = { $regex: q, $options: 'i' };
  }
  if (genre) {
    query.genres = genre;
  }
  if (minYear || maxYear) {
    query.year = {};
    if (minYear) query.year.$gte = Number(minYear);
    if (maxYear) query.year.$lte = Number(maxYear);
  }
  return query;
}

app.get('/api/stats', async (req, res) => {
  try {
    const database = await connectDB();
    const animes = database.collection('animes');
    const total = await animes.countDocuments();
    const averageScoreAgg = await animes
      .aggregate([
        { $match: { score: { $ne: null } } },
        { $group: { _id: null, avgScore: { $avg: '$score' } } }
      ])
      .toArray();
    const topGenres = await animes
      .aggregate([
        { $unwind: '$genres' },
        { $group: { _id: '$genres', count: { $sum: 1 }, avgScore: { $avg: '$score' } } },
        { $sort: { count: -1 } },
        { $limit: 8 }
      ])
      .toArray();
    res.json({
      totalAnimes: total,
      averageScore: averageScoreAgg[0]?.avgScore ?? null,
      topGenres
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Failed to fetch stats' });
  }
});

app.get('/api/animes/search', async (req, res) => {
  try {
    const database = await connectDB();
    const animes = database.collection('animes');
    const { q, genre, minYear, maxYear, limit = 24 } = req.query;
    const query = buildSearchQuery({ q, genre, minYear, maxYear });
    const docs = await animes
      .find(query)
      .sort({ score: -1 })
      .project({
        animeID: 1,
        title: 1,
        type: 1,
        year: 1,
        score: 1,
        genres: 1,
        imageUrl: 1
      })
      .limit(Number(limit))
      .toArray();
    res.json(docs);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Failed to search animes' });
  }
});

app.get('/api/animes/top', async (req, res) => {
  try {
    const database = await connectDB();
    const animes = database.collection('animes');
    const { limit = 12 } = req.query;
    const docs = await animes
      .find({ score: { $ne: null } })
      .sort({ score: -1, year: -1 })
      .limit(Number(limit))
      .project({
        animeID: 1,
        title: 1,
        type: 1,
        score: 1,
        year: 1,
        genres: 1,
        imageUrl: 1
      })
      .toArray();
    res.json(docs);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Failed to fetch top anime' });
  }
});

app.get('/api/animes/:id', async (req, res) => {
  try {
    const database = await connectDB();
    const animes = database.collection('animes');
    const animeID = Number(req.params.id);
    const doc = await animes.findOne({ animeID });
    if (!doc) {
      return res.status(404).json({ message: 'Anime not found' });
    }
    res.json(doc);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Failed to fetch anime detail' });
  }
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

async function start() {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`Server listening on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server', error);
    process.exit(1);
  }
}

start();

