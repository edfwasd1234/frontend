const API_BASE = 'https://new-backend-c4oc.onrender.com'; // backend on Render
const sourceSelect = document.getElementById('sourceSelect');
const newsContainer = document.getElementById('newsContainer');
const featured = document.getElementById('featured');
const yr = document.getElementById('yr'); 
yr.textContent = new Date().getFullYear();

async function fetchNews(source) {
  const res = await fetch(`${API_BASE}/api/news?source=${source}`);
  if (!res.ok) throw new Error('failed');
  const data = await res.json();
  return data.articles || [];
}

function createArticleCard(a) {
  const div = document.createElement('div');
  div.className = 'card';
  const img = a.image ? `<img src="${a.image}" alt="thumb">` : '';
  div.innerHTML = `<a href="${a.link}" target="_blank" style="text-decoration:none;color:inherit">${img}<h3 style="margin:0;">${a.title}</h3><p style="color:#666">${a.description || ''}</p><small>${a.pubDate || ''}</small></a>`;
  return div;
}

function createInlineAd() {
  const d = document.createElement('div');
  d.className = 'ad-container card';
  d.innerHTML = '<ins class="adsbygoogle" style="display:block" data-ad-client="ca-pub-5072016093514698" data-ad-slot="1184144917" data-ad-format="auto"></ins><script>(adsbygoogle = window.adsbygoogle || []).push({});</script>';
  return d;
}

async function render(source) {
  featured.innerHTML = '<div class="card">Loading…</div>';
  newsContainer.innerHTML = '';
  try {
    const articles = await fetchNews(source);
    if (!articles.length) { 
      featured.innerHTML = '<div class="card">No articles found</div>'; 
      return; 
    }
    const first = articles[0];
    featured.innerHTML = `<a href="${first.link}" target="_blank" style="text-decoration:none;color:inherit"><img src="${first.image || 'https://via.placeholder.com/1200x600?text=No+Image'}" alt="featured"><h2>${first.title}</h2><p style="color:#666">${first.description || ''}</p></a>`;
    const left = document.createElement('div'); 
    left.className = 'articles';
    const right = document.createElement('div'); 
    right.className = 'card'; 
    right.innerHTML = '<h4>Top stories</h4>';
    let count = 0;
    for (let i = 1; i < Math.min(articles.length, 30); i++) {
      const a = articles[i];
      left.appendChild(createArticleCard(a));
      count++;
      if (count % 3 === 0) { 
        left.appendChild(createInlineAd()); 
      }
    }
    newsContainer.appendChild(left);
    newsContainer.appendChild(right);
  } catch (e) { 
    console.error(e); 
    featured.innerHTML = '<div class="card">Failed to load articles</div>'; 
  }
}

document.getElementById('searchBtn').addEventListener('click', async () => {
  const q = document.getElementById('search').value.trim();
  if (!q) return;
  featured.innerHTML = '';
  newsContainer.innerHTML = '<div class="card">Searching…</div>';
  try {
    const res = await fetch(`${API_BASE}/api/news`);
    const data = await res.json();
    const results = (data.articles || []).filter(it => ((it.title||'') + ' ' + (it.description||'')).toLowerCase().includes(q.toLowerCase()));
    newsContainer.innerHTML = '';
    const left = document.createElement('div'); 
    left.className = 'articles';
    results.forEach((r, idx) => { 
      left.appendChild(createArticleCard(r)); 
      if ((idx+1) % 3 === 0) left.appendChild(createInlineAd()); 
    });
    newsContainer.appendChild(left);
  } catch (e) { 
    newsContainer.innerHTML = '<div class="card">Search failed</div>'; 
  }
});

sourceSelect.addEventListener('change', (e) => render(e.target.value));
document.getElementById('openAuth').addEventListener('click', () => document.getElementById('authModal').classList.remove('hidden'));
document.getElementById('closeAuth').addEventListener('click', () => document.getElementById('authModal').classList.add('hidden'));
render(sourceSelect.value);
