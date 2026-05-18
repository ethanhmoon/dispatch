
//bookmark page

// Loads saved articles from /api/saved
// builds a Chart.js pie chart for categories.

window.addEventListener('DOMContentLoaded', loadSaved);

async function loadSaved() {
  const grid = document.getElementById('savedGrid');
  const chartCanvas = document.getElementById('categoryChart');
  grid.innerHTML = '<p class="empty-state">Loading...</p>';

  try {
    const res = await fetch('/api/saved');
    const articles = await res.json();
    renderSaved(articles);
    renderChart(articles, chartCanvas);
  } catch (err) {
    console.error(err);
    grid.innerHTML = '<p class="empty-state">Failed to load bookmarks.</p>';
  }
}

// saved article cards 
function renderSaved(articles) {
  const grid = document.getElementById('savedGrid');
  grid.innerHTML = '';

  if (!articles || articles.length === 0) {
    grid.innerHTML = '<p class="empty-state">No saved articles yet.</p>';
    return;
  }

  articles.forEach((a) => grid.appendChild(buildSavedCard(a)));
}

// Build a card for a saved article (title, source, category, link)
function buildSavedCard(article) {
  const card = document.createElement('div');
  card.className = 'card';

  const body = document.createElement('div');
  body.className = 'card-body';

  const meta = document.createElement('div');
  meta.className = 'card-meta';
  meta.textContent = `${article.source || 'Unknown'} · ${article.category || 'general'}`;
  body.appendChild(meta);

  const headline = document.createElement('h3');
  headline.textContent = article.title || 'Untitled';
  body.appendChild(headline);

  const desc = document.createElement('p');
  desc.textContent = article.summary || '';
  body.appendChild(desc);

  const actions = document.createElement('div');
  actions.className = 'card-actions';

  const readBtn = document.createElement('a');
  readBtn.className = 'btn';
  readBtn.textContent = 'Read full article';
  readBtn.href = article.url || '#';
  readBtn.target = '_blank';
  readBtn.rel = 'noopener';
  actions.appendChild(readBtn);

  body.appendChild(actions);
  card.appendChild(body);
  return card;
}

// Build doughnut chart from category count and nothing if no saved
function renderChart(articles, canvas) {
  if (!articles || articles.length === 0) {
    canvas.style.display = 'none';
    return;
  }
  canvas.style.display = 'block';

  const counts = {};
  articles.forEach((a) => {
    const c = a.category || 'general';
    counts[c] = (counts[c] || 0) + 1;
  });

  const labels = Object.keys(counts);
  const data = Object.values(counts);

  new Chart(canvas, {
    type: 'doughnut',
    data: {
      labels,
      datasets: [{
        data,
        backgroundColor: [
          '#4a9eff', '#ff6b6b', '#edc260', '#00f6b4', '#b388ff', '#ff9f1c', '#ef476f',
        ],
        borderColor: '#0f0f0f',
        borderWidth: 2,
      }],
    },

    options: {
      responsive: true,
      plugins: {
        legend: {
          position: 'bottom',
          labels: { color: '#fff' },
        },
      },
    },

  });
}
