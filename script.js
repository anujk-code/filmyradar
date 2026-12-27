const SUPABASE_URL = 'https://nzpgfcdaxjztggkjozzn.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_ZSw0bx0SCUNmuVW_KBzu-A_2apHB-U5';

const db = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

let allMovies = [];

async function loadMovies() {
  const { data, error } = await db
    .from('movies')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    document.getElementById('moviesGrid').innerHTML = `<p>Error loading movies: ${error.message}</p>`;
    return;
  }

  allMovies = data || [];
  renderMovies(allMovies);
  renderSidebar(allMovies);
}

function renderMovies(movies) {
  const grid = document.getElementById('moviesGrid');
  if (!movies.length) {
    grid.innerHTML = `<p style="color:#888;">Abhi koi movie add nahi hui hai. admin.html se add karein!</p>`;
    return;
  }

  grid.innerHTML = movies.map(m => `
    <a href="movie.html?slug=${encodeURIComponent(m.slug)}" class="movie-card">
      ${m.is_featured ? '<span class="badge-featured">FEATURED</span>' : ''}
      ${m.rating ? `<span class="badge-rating">★ ${m.rating}</span>` : ''}
      <img src="${m.poster_url || 'https://via.placeholder.com/300x450?text=No+Poster'}" alt="${m.title}" loading="lazy" />
      <div class="movie-info">
        <div class="movie-title">${m.title}</div>
        <div class="movie-year">${m.release_year || ''} • ${m.ott_platform || m.language || ''}</div>
      </div>
    </a>
  `).join('');
}

function renderSidebar(movies) {
  const genreCounts = {};
  const years = new Set();

  movies.forEach(m => {
    if (m.genre) {
      genreCounts[m.genre] = (genreCounts[m.genre] || 0) + 1;
    }
    if (m.release_year) years.add(m.release_year);
  });

  const genreList = document.getElementById('genreList');
  genreList.innerHTML = Object.entries(genreCounts).map(([genre, count]) => `
    <li onclick="filterCategory('${genre}')">
      <span>• ${genre}</span>
      <span>${count}</span>
    </li>
  `).join('') || '<li>No genres yet</li>';

  const yearGrid = document.getElementById('yearGrid');
  const sortedYears = [...years].sort((a, b) => b - a);
  yearGrid.innerHTML = (sortedYears.length ? sortedYears : [2026, 2025, 2024]).map(y => `
    <button class="year-btn" onclick="filterYear(${y})">${y}</button>
  `).join('');
}

function filterCategory(cat) {
  document.getElementById('gridHeading').textContent = `| ${cat}`;
  const filtered = allMovies.filter(m =>
    (m.genre && m.genre.toLowerCase().includes(cat.toLowerCase())) ||
    (m.language && m.language.toLowerCase().includes(cat.toLowerCase()))
  );
  renderMovies(filtered);
}

function filterYear(year) {
  document.getElementById('gridHeading').textContent = `| Release Year: ${year}`;
  renderMovies(allMovies.filter(m => Number(m.release_year) === Number(year)));
}

function applySearch() {
  const query = (document.getElementById('mainSearchInput').value || document.getElementById('navSearchInput').value).trim().toLowerCase();
  if (!query) {
    document.getElementById('gridHeading').textContent = '| Featured Titles';
    renderMovies(allMovies);
    return;
  }
  document.getElementById('gridHeading').textContent = `| Search: "${query}"`;
  renderMovies(allMovies.filter(m => m.title.toLowerCase().includes(query)));
}

async function loadDeals() {
  const { data } = await db
    .from('deals')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(4);

  const grid = document.getElementById('dealsGrid');
  if (!data || !data.length) {
    grid.innerHTML = `<p style="color:#888;">Jald hi best Amazon & Flipkart deals yahan aayenge!</p>`;
    return;
  }

  grid.innerHTML = data.map(d => `
    <div class="deal-card">
      <div>
        <img src="${d.image_url || 'https://via.placeholder.com/200x120?text=Deal'}" alt="${d.title}" />
        <div class="deal-title">${d.title}</div>
        <div class="deal-price">${d.price || ''}</div>
      </div>
      <a href="${d.affiliate_url}" target="_blank" rel="nofollow sponsored" class="deal-btn">
        Buy on ${d.platform || 'Store'}
      </a>
    </div>
  `).join('');
}

document.getElementById('navSearchInput').addEventListener('keyup', (e) => {
  if (e.key === 'Enter') applySearch();
});

loadMovies();
loadDeals();
