// Mock product data (id, title, price, rating, reviews, brand, category, prime, stock, createdAt)
const products = [
  {id:1,title:"Apex Noise‑Canceling Headphones",price:149.99,rating:4.5,reviews:2413,brand:"Apex",category:"Electronics",prime:true, stock:true, createdAt:"2025-06-10"},
  {id:2,title:"Nimbus 14 Ultrabook Laptop",price:899.00,rating:4.2,reviews:812,brand:"Nimbus",category:"Electronics",prime:true, stock:true, createdAt:"2025-04-02"},
  {id:3,title:"ZenTech Wireless Mouse",price:24.99,rating:4.0,reviews:5342,brand:"ZenTech",category:"Electronics",prime:false, stock:true, createdAt:"2024-12-18"},
  {id:4,title:"HomePro Air Fryer XL",price:119.00,rating:4.6,reviews:1203,brand:"HomePro",category:"Home",prime:true, stock:true, createdAt:"2025-01-05"},
  {id:5,title:"PaperMint Hardcover Notebook",price:12.49,rating:4.8,reviews:210,brand:"PaperMint",category:"Books",prime:true, stock:true, createdAt:"2024-10-01"},
  {id:6,title:"Apex 4K Action Camera",price:199.00,rating:4.1,reviews:964,brand:"Apex",category:"Electronics",prime:false, stock:false, createdAt:"2023-08-20"},
  {id:7,title:"Nimbus Smart Bulb (4‑Pack)",price:34.99,rating:4.4,reviews:3112,brand:"Nimbus",category:"Home",prime:true, stock:true, createdAt:"2024-11-11"},
  {id:8,title:"ZenTech Mechanical Keyboard",price:79.00,rating:4.7,reviews:1548,brand:"ZenTech",category:"Electronics",prime:true, stock:true, createdAt:"2025-07-21"},
  {id:9,title:"Cozy Cotton Throw Blanket",price:39.99,rating:4.5,reviews:688,brand:"HomePro",category:"Home",prime:true, stock:true, createdAt:"2024-09-09"},
  {id:10,title:"Mindful Productivity Planner",price:18.00,rating:4.3,reviews:142,brand:"PaperMint",category:"Books",prime:false, stock:true, createdAt:"2025-02-17"},
  {id:11,title:"STEM Robot Kit for Kids",price:49.99,rating:4.4,reviews:987,brand:"ZenTech",category:"Toys",prime:true, stock:true, createdAt:"2023-11-05"},
  {id:12,title:"Apex Fitness Smartwatch",price:129.99,rating:3.9,reviews:255,brand:"Apex",category:"Electronics",prime:true, stock:true, createdAt:"2025-05-28"},
  {id:13,title:"Nimbus JavaScript Handbook",price:27.50,rating:4.9,reviews:72,brand:"PaperMint",category:"Books",prime:true, stock:true, createdAt:"2025-08-01"},
  {id:14,title:"Minimalist Canvas Sneakers",price:59.00,rating:4.1,reviews:441,brand:"ZenTech",category:"Fashion",prime:false, stock:true, createdAt:"2024-07-12"},
  {id:15,title:"Comfort Foam Pillow (2‑Pack)",price:44.00,rating:4.6,reviews:2051,brand:"HomePro",category:"Home",prime:true, stock:true, createdAt:"2025-03-19"},
  {id:16,title:"Apex USB‑C GaN Charger 65W",price:39.00,rating:4.8,reviews:3201,brand:"Apex",category:"Electronics",prime:true, stock:true, createdAt:"2025-08-10"}
];

const state = { query:"", sort:"relevance", perPage:8, page:1, grid:true };

const els = {
  results: document.getElementById('results'),
  pagination: document.getElementById('pagination'),
  count: document.getElementById('count'),
  queryLabel: document.getElementById('queryLabel'),
  searchInput: document.getElementById('searchInput'),
  categorySelect: document.getElementById('categorySelect'),
  sortSelect: document.getElementById('sortSelect'),
  viewBtn: document.getElementById('viewBtn')
};

function applyFilters(resetPage=false){
  if(resetPage) state.page = 1;
  state.query = els.searchInput.value.trim().toLowerCase();
  const chosenCategory = els.categorySelect.value;

  const cats = [...document.querySelectorAll('input[name="cat"]:checked')].map(i=>i.value);
  const brands = [...document.querySelectorAll('input[name="brand"]:checked')].map(i=>i.value);
  const primeOnly = document.getElementById('primeOnly').checked;
  const inStockOnly = document.getElementById('inStockOnly').checked;
  const min = parseFloat(document.getElementById('minPrice').value);
  const max = parseFloat(document.getElementById('maxPrice').value);
  const ratingMin = parseInt((document.querySelector('input[name="rating"]:checked')||{value:0}).value,10);

  let filtered = products.filter(p=>{
    if(state.query && !p.title.toLowerCase().includes(state.query)) return false;
    if(chosenCategory!== 'all' && p.category!==chosenCategory) return false;
    if(cats.length && !cats.includes(p.category)) return false;
    if(brands.length && !brands.includes(p.brand)) return false;
    if(primeOnly && !p.prime) return false;
    if(inStockOnly && !p.stock) return false;
    if(!isNaN(min) && p.price < min) return false;
    if(!isNaN(max) && p.price > max) return false;
    if(p.rating < ratingMin) return false;
    return true;
  });

  const sort = els.sortSelect.value;
  state.sort = sort;
  filtered.sort((a,b)=>{
    switch(sort){
      case 'price-asc': return a.price - b.price;
      case 'price-desc': return b.price - a.price;
      case 'rating-desc': return b.rating - a.rating;
      case 'newest': return new Date(b.createdAt) - new Date(a.createdAt);
      default:
        const q = state.query;
        const score = (p)=> (q? (p.title.toLowerCase().includes(q)?10:0):0) + (p.prime?2:0) + p.rating;
        return score(b)-score(a);
    }
  });

  render(filtered);
}

function render(list){
  els.count.textContent = list.length;
  els.queryLabel.textContent = state.query ? `"${state.query}"` : 'All';

  const totalPages = Math.max(1, Math.ceil(list.length / state.perPage));
  state.page = Math.min(state.page, totalPages);
  const start = (state.page - 1) * state.perPage;
  const pageItems = list.slice(start, start + state.perPage);

  els.results.className = state.grid ? 'grid' : '';
  els.viewBtn.textContent = state.grid ? 'Grid view' : 'List view';
  els.viewBtn.setAttribute('aria-pressed', String(!state.grid));

  els.results.innerHTML = '';
  const tpl = document.getElementById('cardTemplate');
  pageItems.forEach(p=>{
    const node = tpl.content.cloneNode(true);
    node.querySelector('.title').textContent = p.title;
    node.querySelector('.price').textContent = new Intl.NumberFormat(undefined,{style:'currency',currency:'USD'}).format(p.price);
    node.querySelector('.stars').textContent = '★★★★★'.slice(0, Math.round(p.rating)) + '☆☆☆☆☆'.slice(Math.round(p.rating));
    node.querySelector('.count').textContent = `(${p.reviews.toLocaleString()})`;
    node.querySelector('.ship').textContent = p.stock ? 'FREE Returns · Ships today' : 'Currently out of stock';
    node.querySelector('.ship').style.color = p.stock ? '#6b7280' : '#ef4444';
    const primeBadge = node.querySelector('.prime-badge');
    if(p.prime){ primeBadge.style.display='inline-flex'; primeBadge.innerHTML = '<strong class="prime">Prime</strong> • Fast delivery'; }

    if(!state.grid){
      const card = node.querySelector('.card');
      card.style.flexDirection = 'row';
      card.querySelector('.imgbox').style.width = '240px';
      card.querySelector('.imgbox').style.height = '180px';
      card.querySelector('.content').style.flex = '1';
    }

    els.results.appendChild(node);
  });

  els.pagination.innerHTML = '';
  function addBtn(label, page, disabled=false, active=false){
    const btn = document.createElement('button');
    btn.textContent = label;
    if(active) btn.classList.add('active');
    if(disabled){ btn.disabled = true; btn.style.opacity = .5; }
    btn.addEventListener('click', ()=>{ state.page = page; render(list); window.scrollTo({top:0,behavior:'smooth'}); });
    els.pagination.appendChild(btn);
  }
  addBtn('Prev', Math.max(1, state.page-1), state.page===1);
  for(let i=1;i<=totalPages;i++) addBtn(String(i), i, false, i===state.page);
  addBtn('Next', Math.min(totalPages, state.page+1), state.page===totalPages);
}

function toggleView(){ state.grid = !state.grid; applyFilters(); }

function resetFilters(){
  document.getElementById('primeOnly').checked=false;
  document.getElementById('inStockOnly').checked=false;
  document.querySelectorAll('input[name="cat"]').forEach(i=>i.checked=false);
  document.querySelectorAll('input[name="brand"]').forEach(i=>i.checked=false);
  document.querySelector('input[name="rating"][value="0"]').checked = true;
  document.getElementById('minPrice').value='';
  document.getElementById('maxPrice').value='';
  document.getElementById('categorySelect').value='all';
  document.getElementById('searchInput').value='';
  els.sortSelect.value='relevance';
  state.grid = true;
  applyFilters(true);
}

// Initialize
applyFilters(true);