/* Wishlist, About, Contact, Gallery/lookbook */
function renderWishlist(){
  const w = getWishlist();
  const list = getProducts().filter(p=>w.includes(p.id));
  document.getElementById("main").innerHTML = `<div class="section">
    <div class="section-head"><h1>Wishlist</h1></div>
    ${list.length
      ? `<div class="grid products">${list.map(productCard).join("")}</div>`
      : `<div class="empty-state"><p>Nothing saved yet. Tap the heart on any product.</p><a class="btn btn-dark" href="#/shop">Browse products</a></div>`}
  </div>`;
  observeReveals();
}

function renderAbout(){
  document.getElementById("main").innerHTML = `
  <section class="about-grid">
    <div>
      <h1>About ZARAIB</h1>
      <p class="muted" style="margin-top:1rem">ZARAIB Cloths was founded with one belief: great Pakistani clothing should be premium in quality and fair in price. We work directly with fabric mills and tailors, so what you see is exactly what you get.</p>
      <p class="muted" style="margin-top:1rem">From everyday kurtas to festive lawn suits and wedding-ready sarees, every piece is inspected before it leaves our store.</p>
    </div>
    <div class="art"><img src="${zaraibImage({colors:[{hex:"#b08d3e"}]},0)}" alt="ZARAIB brand editorial image in gold tones"></div>
  </section>
  <section class="section">
    <h2 style="margin-bottom:1.4rem">Visit our store</h2>
    <div class="contact-grid">
      <div class="contact-card"><h3>Location</h3><p class="muted">Shop 12, Liberty Market, Gulberg III, Lahore</p></div>
      <div class="contact-card"><h3>Opening hours</h3><p class="muted">Monday – Saturday: 11am – 9pm<br>Sunday: 2pm – 8pm</p></div>
      <div class="contact-card"><h3>Call or WhatsApp</h3><p class="muted">+92 300 1234567</p></div>
    </div>
  </section>`;
}

function renderContact(){
  document.getElementById("main").innerHTML = `<div class="section">
    <h1>Contact us</h1>
    <div class="contact-grid" style="padding-block:2rem">
      <div class="contact-card"><h3>Customer care</h3><p class="muted">WhatsApp: +92 300 1234567<br>Email: care@zaraibcloths.pk</p></div>
      <div class="contact-card"><h3>Store</h3><p class="muted">Shop 12, Liberty Market, Gulberg III, Lahore<br>Open Mon–Sat 11am–9pm</p></div>
      <div class="contact-card"><h3>Orders & delivery</h3><p class="muted">Delivery in 3–5 working days across Pakistan. Cash on Delivery, JazzCash and Easypaisa accepted.</p></div>
    </div>
    <a class="btn btn-gold" href="https://wa.me/${WHATSAPP_NUMBER}" target="_blank" rel="noopener">Order on WhatsApp</a>
  </div>`;
}

function renderGallery(){
  const items = getGallery();
  document.getElementById("main").innerHTML = `<div class="section">
    <div class="section-head"><h1>Lookbook</h1>${isAdmin()?`<button class="btn btn-outline" id="addMediaBtn">Add photo / video</button>`:""}</div>
    <div class="gallery-grid" id="galleryGrid"></div>
  </div>`;
  const draw = ()=>{
    document.getElementById("galleryGrid").innerHTML = items.map((g,i)=>{
      if (g.type==="video"){
        const url = g.url.replace("watch?v=","embed/").replace("youtu.be/","www.youtube.com/embed/");
        return `<figure class="gallery-item video"><iframe src="${esc(url)}" title="${esc(g.cap)}" loading="lazy" allowfullscreen></iframe><figcaption class="cap">${esc(g.cap)}</figcaption></figure>`;
      }
      const src = g.url || zaraibImage({colors:[{hex:g.tone||"#b08d3e"}], name:g.seed},0);
      return `<figure class="gallery-item"><img src="${esc(src)}" alt="${esc(g.cap)}" loading="lazy"><figcaption class="cap">${esc(g.cap)}</figcaption></figure>`;
    }).join("");
    if (isAdmin()){
      document.getElementById("galleryGrid").insertAdjacentHTML("beforeend",
        items.map((g,i)=>`<button class="btn btn-danger" data-delmedia="${i}" style="align-self:start">Delete “${esc(g.cap)}”</button>`).join(""));
    }
  };
  draw();
  const grid = document.getElementById("galleryGrid");
  grid.addEventListener("click", e=>{
    const d = e.target.closest("[data-delmedia]");
    if (d){ removeGalleryItem(Number(d.dataset.delmedia)); renderGallery(); }
  });
  const addBtn = document.getElementById("addMediaBtn");
  if (addBtn) addBtn.onclick = ()=>{
    const type = prompt("Type: image or video?") || "";
    const url = prompt("Media URL (image URL or YouTube link):") || "";
    const cap = prompt("Caption:") || "Lookbook";
    if (!url) return toast("A URL is required","error");
    addGalleryItem({type: type.trim().toLowerCase()==="video"?"video":"image", url: url.trim(), cap: cap.trim()});
    toast("Added to lookbook","success");
    renderGallery();
  };
}