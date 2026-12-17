/* Product detail: gallery with zoom, size/colour selectors, qty, cart, reviews */
function renderProduct(id){
  const p = getProducts().find(x=>x.id===id);
  const main = document.getElementById("main");
  if (!p){ main.innerHTML = `<div class="empty-state"><p>Product not found.</p><a class="btn btn-dark" href="#/shop">Back to shop</a></div>`; return; }
  const reviews = getReviews(id);
  const avg = reviews.length ? (reviews.reduce((s,r)=>s+r.r,0)/reviews.length).toFixed(1) : null;
  const discount = p.oldPrice ? Math.round((1 - p.price/p.oldPrice)*100) : 0;

  main.innerHTML = `
  <nav aria-label="Breadcrumb" style="padding-top:1.5rem;font-size:.9rem" class="muted">
    <a href="#/">Home</a> / <a href="#/shop?cat=${p.cat}">${esc(p.sub)}</a> / ${esc(p.name)}
  </nav>
  <div class="pd">
    <div>
      <div class="pd-gallery-main" id="pdMain"><img id="pdMainImg" src="${zaraibImage(p,0)}" alt="${esc(p.name)}"></div>
      <div class="pd-thumbs" id="pdThumbs">
        ${p.colors.map((c,i)=>`<button class="${i===0?"active":""}" data-ci="${i}" aria-label="View ${esc(c.name)}"><img src="${zaraibImage(p,i)}" alt="${esc(c.name)}"></button>`).join("")}
      </div>
    </div>
    <div class="pd-info">
      <h1>${esc(p.name)}</h1>
      <p class="card-cat">${esc(p.sub)}${avg?` · ${starRow(Math.round(avg))} ${avg} (${reviews.length})`:""}</p>
      <p class="pd-price"><span class="price">${money(p.price)}</span>${p.oldPrice?`<span class="price-old">${money(p.oldPrice)}</span> <span class="badge-tag sale">-${discount}%</span>`:""}</p>
      ${p.stock>0?`<p class="stock-in">In stock — ${p.stock} available</p>`:`<p class="stock-out">Out of stock</p>`}
      <div class="opt-group"><p>Size</p><div id="sizeBtns">
        ${p.sizes.map((s,i)=>`<button class="size-btn ${i===0?"active":""}" data-size="${esc(s)}">${esc(s)}</button>`).join("")}
      </div>
      <button class="link-btn" id="sizeChartBtn">Size chart</button></div>
      <div class="opt-group"><p>Colour</p><div id="colorBtns">
        ${p.colors.map((c,i)=>`<button class="color-btn ${i===0?"active":""}" data-color="${esc(c.name)}" data-ci="${i}"><span class="color-dot" style="background:${c.hex}"></span>${esc(c.name)}</button>`).join("")}
      </div></div>
      <div class="opt-group"><p>Quantity</p>
        <div class="qty">
          <button id="qMinus" aria-label="Decrease quantity">−</button>
          <span id="qVal">1</span>
          <button id="qPlus" aria-label="Increase quantity">+</button>
        </div>
      </div>
      <div class="pd-actions">
        <button class="btn btn-dark" id="addCartBtn" ${p.stock<=0?"disabled":""}>Add to Cart</button>
        <button class="btn btn-gold" id="buyNowBtn" ${p.stock<=0?"disabled":""}>Buy Now</button>
      </div>
      <p class="muted" style="margin-top:1rem">Delivery in 3–5 working days · Cash on Delivery available</p>
    </div>
  </div>
  <section class="reviews">
    <h2>Customer reviews</h2>
    <form class="review-form" id="reviewForm">
      <label for="rvName">Your name</label>
      <input id="rvName" required maxlength="40" placeholder="e.g. Ali">
      <label for="rvStars">Rating</label>
      <select id="rvStars"><option value="5">5 — Excellent</option><option value="4">4 — Good</option><option value="3">3 — Average</option><option value="2">2 — Poor</option><option value="1">1 — Bad</option></select>
      <label for="rvText">Review</label>
      <textarea id="rvText" required rows="3" maxlength="300" placeholder="How was the fabric, fit, delivery?"></textarea>
      <button class="btn btn-dark" type="submit">Submit review</button>
    </form>
    <div id="reviewList">${reviews.map(r=>`<div class="review"><p>${starRow(r.r)} <strong>${esc(r.n)}</strong></p><p>${esc(r.t)}</p></div>`).join("") || '<p class="muted" style="margin-top:1rem">No reviews yet — be the first!</p>'}</div>
  </section>`;

  /* gallery + zoom */
  let colorIdx = 0;
  const mainImg = document.getElementById("pdMainImg");
  document.getElementById("pdThumbs").addEventListener("click", e=>{
    const b = e.target.closest("button"); if(!b) return;
    colorIdx = Number(b.dataset.ci);
    mainImg.src = zaraibImage(p, colorIdx);
    document.querySelectorAll("#pdThumbs button").forEach(x=>x.classList.toggle("active", x===b));
    document.querySelectorAll("#colorBtns .color-btn").forEach(x=>x.classList.toggle("active", Number(x.dataset.ci)===colorIdx));
  });
  const zoomBox = document.getElementById("pdMain");
  zoomBox.addEventListener("mousemove", e=>{
    const r = zoomBox.getBoundingClientRect();
    const x = (e.clientX-r.left)/r.width, y = (e.clientY-r.top)/r.height;
    mainImg.style.transformOrigin = `${x*100}% ${y*100}%`;
    mainImg.style.transform = "scale(1.8)";
  });
  zoomBox.addEventListener("mouseleave", ()=>{ mainImg.style.transform = "scale(1)"; });

  /* options */
  let size = p.sizes[0];
  document.getElementById("sizeBtns").addEventListener("click", e=>{
    const b = e.target.closest(".size-btn"); if(!b) return;
    size = b.dataset.size;
    document.querySelectorAll("#sizeBtns .size-btn").forEach(x=>x.classList.toggle("active", x===b));
  });
  document.getElementById("colorBtns").addEventListener("click", e=>{
    const b = e.target.closest(".color-btn"); if(!b) return;
    colorIdx = Number(b.dataset.ci);
    mainImg.src = zaraibImage(p, colorIdx);
    document.querySelectorAll("#colorBtns .color-btn").forEach(x=>x.classList.toggle("active", x===b));
  });

  let qty = 1;
  const qVal = document.getElementById("qVal");
  document.getElementById("qMinus").onclick = ()=>{ qty = Math.max(1, qty-1); qVal.textContent = qty; };
  document.getElementById("qPlus").onclick = ()=>{ qty = Math.min(p.stock||1, qty+1); qVal.textContent = qty; };

  const color = ()=>p.colors[colorIdx].name;
  document.getElementById("addCartBtn").onclick = ()=>addToCart(p.id, size, color(), qty);
  document.getElementById("buyNowBtn").onclick = ()=>{ addToCart(p.id, size, color(), qty); location.hash = "#/checkout"; };
  document.getElementById("sizeChartBtn").onclick = openSizeChart;

  document.getElementById("reviewForm").addEventListener("submit", e=>{
    e.preventDefault();
    addReview(p.id, {n:document.getElementById("rvName").value.trim(), r:Number(document.getElementById("rvStars").value), t:document.getElementById("rvText").value.trim()});
    toast("Thank you for your review!","success");
    renderProduct(id);
  });
}