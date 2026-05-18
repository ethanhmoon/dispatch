//home page 

let allArticles = []; // most recent fetch — used for client-side search
let currentCategory = 'all';
let swiperInstance = null;

// get the default feed
window.addEventListener('DOMContentLoaded', () => {
  loadArticles('all');
  setupFilters();
  setupSearch();
});

// get news from backend
async function loadArticles(category) {
  const grid = document.getElementById('articleGrid');
  const wrapper = document.getElementById('featuredWrapper');
  grid.innerHTML = '<p class="empty-state">Loading...</p>';
  wrapper.innerHTML = '';



  const param = category && category !== 'all' ? `?category=${category}` : '';

  try {
    const res = await fetch(`/api/news${param}`);
    const articles = await res.json();

    allArticles = Array.isArray(articles) ? articles : [];
    renderArticles(allArticles);
  } catch (err) {
    console.error(err);
    grid.innerHTML = '<p class="empty-state">Failed to load articles.</p>';
  }
}

// carousel + main grid
function renderArticles(articles) {
  const grid = document.getElementById('articleGrid');
  const wrapper = document.getElementById('featuredWrapper');
  grid.innerHTML = '';
  wrapper.innerHTML = '';

  if (articles.length === 0) {
    grid.innerHTML = '<p class="empty-state">No articles found.</p>';
    return;
  }

  // First 5 articles go to the carousel
  const featured = articles.slice(0, 5);
  featured.forEach((a) => {
    const slide = document.createElement('div');
    slide.className = 'swiper-slide';
    slide.appendChild(buildCard(a));
    wrapper.appendChild(slide);
  });

  // The rest go to the main grid
  const rest = articles.slice(5);
  rest.forEach((a) => grid.appendChild(buildCard(a)));

  if (swiperInstance) swiperInstance.destroy(true, true);
  swiperInstance = new Swiper('#featuredSwiper', {
    slidesPerView: 1,
    spaceBetween: 16,
    pagination: { el: '.swiper-pagination', clickable: true },
    navigation: { nextEl: '.swiper-button-next', prevEl: '.swiper-button-prev' },
    breakpoints: {
      600: { slidesPerView: 2 },
      900: { slidesPerView: 3 },
    },
  });
}

// Build a single article card element
function buildCard(article) {
  const card = document.createElement('div');
  card.className = 'card';

  const img = document.createElement('img');
  img.src = article.image_url || 'https://placehold.co/600x400/161616/4a9eff?text=Dispatch';
  img.alt = article.title || 'Article image';
  img.onerror = () => { img.src = 'https://placehold.co/600x400/161616/4a9eff?text=Dispatch'; };
  card.appendChild(img);

  const body = document.createElement('div');
  body.className = 'card-body';

  // Source + time meta line
  const meta = document.createElement('div');
  meta.className = 'card-meta';
  meta.textContent = `${article.source_id || 'Unknown'} · ${formatTime(article.pubDate)}`;
  body.appendChild(meta);

  const headline = document.createElement('h3');
  headline.textContent = article.title || 'Untitled';
  body.appendChild(headline);

  const desc = document.createElement('p');
  desc.textContent = (article.description || '').slice(0, 160) + (article.description && article.description.length > 160 ? '…' : '');
  body.appendChild(desc);

  // Read + Save
  const actions = document.createElement('div');
  actions.className = 'card-actions';

  const readBtn = document.createElement('a');
  readBtn.className = 'btn btn-secondary';
  readBtn.textContent = 'Read';
  readBtn.href = article.link || '#';
  readBtn.target = '_blank';
  readBtn.rel = 'noopener';
  actions.appendChild(readBtn);

  const saveBtn = document.createElement('button');
  saveBtn.className = 'btn';
  saveBtn.textContent = 'Save';
  saveBtn.addEventListener('click', () => saveArticle(article, saveBtn));
  actions.appendChild(saveBtn);

  body.appendChild(actions);
  card.appendChild(body);
  return card;
}

// Format timestamp 
function formatTime(ts) {
  if (!ts) return '';
  const date = new Date(ts);
  if (isNaN(date)) return ts;
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

// Send an article to the backend to insert into Supabase
async function saveArticle(article, button) {
  button.disabled = true;
  button.textContent = 'Saving...';

  const payload = {
    title: article.title || 'Untitled',
    url: article.link || '',
    source: article.source_id || 'Unknown',
    summary: article.description || '',
    category: (article.category && article.category[0]) || currentCategory,
  };

  try {
    const res = await fetch('/api/saved', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error('Save failed');
    button.textContent = 'Saved ✓';
  } catch (err) {
    console.error(err);
    button.textContent = 'Error';
    button.disabled = false;
  }
}


// filter buttons 
// switching category triggers a new backend fetch
function setupFilters() {
  document.querySelectorAll('.filter-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      currentCategory = btn.dataset.category;
      loadArticles(currentCategory);
    });
  });
}

// search

function setupSearch() {
  const input = document.getElementById('searchBar');
  input.addEventListener('input', () => {
    const q = input.value.trim().toLowerCase();
    if (!q) {
      renderArticles(allArticles);
      return;
    }
    const filtered = allArticles.filter((a) => {
      const text = `${a.title || ''} ${a.description || ''}`.toLowerCase();
      return text.includes(q);
    });
    renderArticles(filtered);
  });
}
