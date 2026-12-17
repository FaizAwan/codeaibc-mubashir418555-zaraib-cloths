/* UI helpers: SVG product imagery, toasts, badges, modals, reveal animations. */

/* Generate an elegant SVG placeholder "photo" per product/colour.
   Replace by setting an imageUrl on a product in the admin panel. */
function zaraibImage(p, colorIdx){
  if (p.imageUrl) return p.imageUrl;
  const c = p.colors[colorIdx % p.colors.length];
  const hex = c ? c.hex : "#b08d3e";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800" viewBox="0 0 600 800">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="${hex}" stop-opacity=".9"/>
        <stop offset="1" stop-color="#111111"/>
      </linearGradient>
    </defs>
    <rect width="600" height="800" fill="url(#g)"/>
    <g fill="none" stroke="#ffffff" stroke-opacity=".55" stroke-width="3">
      <path d="M300 150 L230 200 L200 340 L250 330 L240 620 L360 620 L350 330 L400 340 L370 200 Z"/>
      <path d="M240 620 L235 700 L365 700 L360 620"/>
      <circle cx="300" cy="120" r="46"/>
    </g>
    <text x="300" y="760" text-anchor="middle" fill="#ffffff" fill-opacity=".85"
      font-family="Georgia,serif" font-size="30" letter-spacing="6">ZARAIB</text>
  </svg>`;
  return "data:image/svg+xml," + encodeURIComponent(svg);
}

function toast(msg, type){
  const wrap = document.getElementById("toastWrap");
  const el = document.createElement("div");
  el.className = "toast " + (type||"");
  el.textContent = msg;
  wrap.appendChild(el);
  setTimeout(()=>{ el.style.opacity="0"; el.style.transition="opacity .4s"; setTimeout(()=>el.remove(),400); }, 2600);
}

function updateBadges(){
  document.getElementById("cartCount").textContent = cartCount();
  document.getElementById("wishCount").textContent = getWishlist().length;
}

function money(n){ return "Rs " + Number(n).toLocaleString("en-PK"); }

function starRow(r){
  let s = "";
  for (let i=1;i<=5;i++) s += i<=r ? "★" : "☆";
  return `<span class="stars" aria-label="${r} of 5 stars">${s}</span>`;
}

function esc(t){
  const d = document.createElement("div");
  d.textContent = String(t);
  return d.innerHTML;
}

/* product card used on home + shop + wishlist */
function productCard(p){
  const wished = getWishlist().includes(p.id);
  const discount = p.oldPrice ? Math.round((1 - p.price/p.oldPrice)*100) : 0;
  const tag = discount ? `<span class="badge-tag sale">-${discount}%</span>`
    : p.isNew ? `<span class="badge-tag new">New</span>` : "";
  const stock = p.stock > 0
    ? `<span class="stock-in">In stock (${p.stock})</span>`
    : `<span class="stock-out">Out of stock</span>`;
  return `<article class="card reveal">
    <a class="card-img" href="#/product/${p.id}" aria-label="${esc(p.name)}">
      <img src="${zaraibImage(p,0)}" alt="${esc(p.name)} in ${esc(p.colors[0].name)}" loading="lazy">
      ${tag}
    </a>
    <button class="heart-btn ${wished?"active":""}" data-wish="${p.id}" aria-label="Add ${esc(p.name)} to wishlist">
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 21s-7-4.6-9.3-9C.9 8.3 2.6 4.6 6 4.2c2-.2 3.8.9 4.7 2.4h2.6c.9-1.5 2.7-2.6 4.7-2.4 3.4.4 5.1 4.1 3.3 7.8C19 16.4 12 21 12 21Z"/></svg>
    </button>
    <div class="card-body">
      <span class="card-cat">${esc(p.sub)}</span>
      <a class="card-name" href="#/product/${p.id}">${esc(p.name)}</a>
      <p><span class="price">${money(p.price)}</span>${p.oldPrice?`<span class="price-old">${money(p.oldPrice)}</span>`:""}</p>
      ${stock}
      <a class="btn btn-dark" href="#/product/${p.id}">View</a>
    </div>
  </article>`;
}

/* delegate clicks for wishlist hearts anywhere */
document.addEventListener("click", e=>{
  const h = e.target.closest("[data-wish]");
  if (h){
    e.preventDefault();
    const active = toggleWish(Number(h.dataset.wish));
    h.classList.toggle("active", active);
  }
});

/* size chart modal */
function openSizeChart(){
  const modal = document.getElementById("sizeChartModal");
  modal.classList.add("open");
  modal.setAttribute("aria-hidden","false");
  renderSizeChart("men");
}
function renderSizeChart(which){
  const chart = SIZE_CHARTS[which];
  document.getElementById("sizeChartBody").innerHTML = `
    <div class="table-wrap"><table>
      <thead><tr>${chart.cols.map(c=>`<th>${c}</th>`).join("")}</tr></thead>
      <tbody>${chart.rows.map(r=>`<tr>${r.map(v=>`<td>${v}</td>`).join("")}</tr>`).join("")}</tbody>
    </table></div>`;
  document.querySelectorAll("#sizeTabs .tab").forEach(b=>b.classList.toggle("active", b.dataset.tab===which));
}
document.addEventListener("click", e=>{
  const modal = document.getElementById("sizeChartModal");
  if (e.target.closest("[data-close]")){ modal.classList.remove("open"); modal.setAttribute("aria-hidden","true"); }
  const tab = e.target.closest("#sizeTabs .tab");
  if (tab) renderSizeChart(tab.dataset.tab);
});

/* scroll reveal */
const revealObserver = new IntersectionObserver(entries=>{
  entries.forEach(en=>{ if(en.isIntersecting){ en.target.classList.add("in"); revealObserver.unobserve(en.target);} });
},{threshold:.08});
function observeReveals(root){
  (root||document).querySelectorAll(".reveal:not(.in)").forEach(el=>revealObserver.observe(el));
}