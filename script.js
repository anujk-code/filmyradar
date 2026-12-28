const SUPABASE_URL = 'https://nzpgfcdaxjztggkjozzn.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_ZSw0bx0SCUNmuVW_KBzu-A_2apHB-U5';

const db = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

let allMovies = [];
let currentFilteredMovies = [];
let currentPage = 1;
const MOVIES_PER_PAGE = 15;

let allDeals = [];
const HOME_DEALS_LIMIT = 10;

function setActiveNav(id) {
  document.querySelectorAll('.nav-links a').forEach(a => a.classList.remove('active'));
  const el = document.getElementById(id);
  if (el) el.classList.add('active');
}

function showHome() {
  setActiveNav('navHome');
  document.getElementById('moviesSection').classList.remove('hidden');
  document.getElementById('searchSection').classList.remove('hidden');
  document.getElementById('dealsWrapper').classList.remove('hidden');
  document.getElementById('deals-section').style.marginTop = '40px';
  document.getElementById('gridHeading').textContent = '| Featured Titles';
  currentFilteredMovies = allMovies;
  currentPage = 1;
  renderMoviesPage();
  renderDeals(allDeals.slice(0, HOME_DEALS_LIMIT));
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function showDealsOnly() {
  setActiveNav('navDeals');
  document.getElementById('moviesSection').classList.add('hidden');
  document.getElementById('searchSection').classList.add('hidden');
  document.getElementById('dealsWrapper').classList.remove('hidden');
  document.getElementById('deals-section').style.marginTop = '10px';
  renderDeals(allDeals);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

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
  currentFilteredMovies = allMovies;
  currentPage = 1;
  renderMoviesPage();
  renderSidebar(allMovies);
}

function renderMoviesPage() {
  const grid = document.getElementById('moviesGrid');
  const paginationEl = document.getElementById('pagination');

  if (!currentFilteredMovies.length) {
    grid.innerHTML = `<p style="color:#888;">Abhi koi movie add nahi hui hai. admin.html se add karein!</p>`;
    paginationEl.innerHTML = '';
    return;
  }

  const totalPages = Math.ceil(currentFilteredMovies.length / MOVIES_PER_PAGE);
  if (currentPage > totalPages) currentPage = totalPages;
  if (currentPage < 1) currentPage = 1;

  const start = (currentPage - 1) * MOVIES_PER_PAGE;
  const pageMovies = currentFilteredMovies.slice(start, start + MOVIES_PER_PAGE);

  grid.innerHTML = pageMovies.map(m => `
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

  if (totalPages <= 1) {
    paginationEl.innerHTML = '';
    return;
  }

  let pagesHtml = `<button class="page-btn" onclick="goToPage(${currentPage - 1})" ${currentPage === 1 ? 'disabled' : ''}>← Prev</button>`;
  for (let i = 1; i <= totalPages; i++) {
    pagesHtml += `<button class="page-btn ${i === currentPage ? 'active' : ''}" onclick="goToPage(${i})">${i}</button>`;
  }
  pagesHtml += `<button class="page-btn" onclick="goToPage(${currentPage + 1})" ${currentPage === totalPages ? 'disabled' : ''}>Next →</button>`;
  paginationEl.innerHTML = pagesHtml;
}

function goToPage(page) {
  currentPage = page;
  renderMoviesPage();
  document.getElementById('moviesSection').scrollIntoView({ behavior: 'smooth' });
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
  document.getElementById('moviesSection').classList.remove('hidden');
  document.getElementById('searchSection').classList.remove('hidden');
  document.getElementById('dealsWrapper').classList.add('hidden');
  document.getElementById('gridHeading').textContent = `| ${cat}`;

  if (cat === 'Bollywood') setActiveNav('navBollywood');
  else if (cat === 'Hindi Dubbed') setActiveNav('navHindi');
  else if (cat === 'Web Series') setActiveNav('navSeries');

  currentFilteredMovies = allMovies.filter(m =>
    (m.genre && m.genre.toLowerCase().includes(cat.toLowerCase())) ||
    (m.language && m.language.toLowerCase().includes(cat.toLowerCase()))
  );
  currentPage = 1;
  renderMoviesPage();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function filterYear(year) {
  document.getElementById('moviesSection').classList.remove('hidden');
  document.getElementById('searchSection').classList.remove('hidden');
  document.getElementById('dealsWrapper').classList.add('hidden');
  document.getElementById('gridHeading').textContent = `| Release Year: ${year}`;
  currentFilteredMovies = allMovies.filter(m => Number(m.release_year) === Number(year));
  currentPage = 1;
  renderMoviesPage();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function applySearch() {
  const query = (document.getElementById('mainSearchInput').value || document.getElementById('navSearchInput').value).trim().toLowerCase();
  document.getElementById('moviesSection').classList.remove('hidden');
  document.getElementById('searchSection').classList.remove('hidden');

  if (!query) {
    showHome();
    return;
  }

  document.getElementById('dealsWrapper').classList.add('hidden');
  document.getElementById('gridHeading').textContent = `| Search: "${query}"`;
  currentFilteredMovies = allMovies.filter(m => m.title.toLowerCase().includes(query));
  currentPage = 1;
  renderMoviesPage();
}

async function loadDeals() {
  const { data } = await db
    .from('deals')
    .select('*')
    .order('created_at', { ascending: false });

  allDeals = data || [];
  renderDeals(allDeals.slice(0, HOME_DEALS_LIMIT));
}

function renderDeals(deals) {
  const grid = document.getElementById('dealsGrid');
  if (!deals || !deals.length) {
    grid.innerHTML = `<p style="color:#888;">Jald hi best Amazon & Flipkart deals yahan aayenge!</p>`;
    return;
  }

  grid.innerHTML = deals.map(d => `
    <div class="deal-card">
      <div>
        <img src="${d.image_url || 'https://via.placeholder.com/200x120?text=Deal'}" alt="${d.title}" loading="lazy" />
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



