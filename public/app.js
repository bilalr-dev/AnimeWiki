const resultsGrid = document.getElementById('resultsGrid');
const topGrid = document.getElementById('topGrid');
const statsPanel = document.getElementById('statsPanel');
const searchForm = document.getElementById('searchForm');
const searchInput = document.getElementById('searchInput');
const genreSelect = document.getElementById('genreSelect');
const minYearInput = document.getElementById('minYear');
const maxYearInput = document.getElementById('maxYear');
const resultsCount = document.getElementById('resultsCount');
const topGenresEl = document.getElementById('topGenres');
const clearBtn = document.getElementById('clearFilters');
const connectionStatus = document.getElementById('connectionStatus');

const PLACEHOLDER =
  'https://dummyimage.com/400x600/141d38/ffffff.png&text=Otaku+Atlas';

async function fetchJSON(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }
  return response.json();
}

function createAnimeCard(anime) {
  const card = document.createElement('article');
  card.className = 'anime-card';
  const img = document.createElement('img');
  img.src = anime.imageUrl || PLACEHOLDER;
  img.alt = anime.title;
  img.onerror = () => {
    img.src = PLACEHOLDER;
  };
  card.appendChild(img);

  const title = document.createElement('h3');
  title.textContent = anime.title;
  card.appendChild(title);

  const meta = document.createElement('div');
  meta.className = 'badge';
  meta.textContent = `${anime.type ?? 'Unknown'} • ${anime.year ?? '—'}`;
  card.appendChild(meta);

  if (typeof anime.score === 'number') {
    const score = document.createElement('div');
    score.className = 'score-pill';
    score.innerHTML = `⭐ ${anime.score.toFixed(2)}`;
    card.appendChild(score);
  }

  if (anime.genres?.length) {
    const genresEl = document.createElement('div');
    genresEl.className = 'genres';
    anime.genres.slice(0, 4).forEach((genre) => {
      const span = document.createElement('span');
      span.textContent = genre;
      genresEl.appendChild(span);
    });
    card.appendChild(genresEl);
  }

  return card;
}

async function loadStats() {
  try {
    const stats = await fetchJSON('/api/stats');
    document.getElementById('totalAnimes').textContent = stats.totalAnimes.toLocaleString();
    document.getElementById('averageScore').textContent = stats.averageScore
      ? stats.averageScore.toFixed(2)
      : '—';
    topGenresEl.innerHTML = '';
    stats.topGenres.forEach((genre) => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'chip';
      chip.dataset.genre = genre._id;
      chip.textContent = `${genre._id} (${genre.count})`;
      chip.addEventListener('click', () => {
        genreSelect.value = genre._id;
        searchForm.dispatchEvent(new Event('submit'));
      });
      topGenresEl.appendChild(chip);
    });
    connectionStatus.textContent = 'Connected';
    connectionStatus.classList.add('connected');
  } catch (error) {
    console.error(error);
    connectionStatus.textContent = 'Disconnected';
    connectionStatus.classList.remove('connected');
  }
}

async function loadTopAnime() {
  try {
    const top = await fetchJSON('/api/animes/top?limit=12');
    topGrid.innerHTML = '';
    top.forEach((anime) => {
      topGrid.appendChild(createAnimeCard(anime));
    });
  } catch (error) {
    console.error(error);
  }
}

async function performSearch(event) {
  event?.preventDefault();
  const params = new URLSearchParams();
  if (searchInput.value.trim()) params.set('q', searchInput.value.trim());
  if (genreSelect.value) params.set('genre', genreSelect.value);
  if (minYearInput.value) params.set('minYear', minYearInput.value);
  if (maxYearInput.value) params.set('maxYear', maxYearInput.value);

  try {
    const results = await fetchJSON(`/api/animes/search?${params.toString()}`);
    resultsGrid.innerHTML = '';
    results.forEach((anime) => resultsGrid.appendChild(createAnimeCard(anime)));
    resultsCount.textContent = `${results.length} anime found`;
  } catch (error) {
    console.error(error);
    resultsGrid.innerHTML =
      '<p style="color: var(--muted);">Failed to load results. Is the API running?</p>';
  }
}

function populateGenreSelect() {
  const genres = [
    'Action',
    'Adventure',
    'Comedy',
    'Fantasy',
    'Romance',
    'Sci-Fi',
    'Suspense',
    'Supernatural'
  ];
  genres.forEach((genre) => {
    const option = document.createElement('option');
    option.value = genre;
    option.textContent = genre;
    genreSelect.appendChild(option);
  });
}

clearBtn.addEventListener('click', () => {
  searchInput.value = '';
  genreSelect.value = '';
  minYearInput.value = '';
  maxYearInput.value = '';
  resultsGrid.innerHTML = '';
  resultsCount.textContent = 'Filters cleared. Search again to see results.';
});

searchForm.addEventListener('submit', performSearch);

populateGenreSelect();
loadStats();
loadTopAnime();

