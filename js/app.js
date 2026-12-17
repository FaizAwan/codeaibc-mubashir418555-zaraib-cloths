/* Hash router + global chrome (nav, search, newsletter, WhatsApp, banners) */
function renderBannerStrip(){
  const banners = DB.get("banners", []);
  let strip = document.getElementById("bannerStrip");
  if (!banners.length){ if (strip) strip.remove(); return; }
  if (!strip){
    strip = document.createElement("div");
    strip.id = "bannerStrip";
    strip.className = "banner-strip";
    document.querySelector(".site-header").before(strip);
  }
  strip.innerHTML = banners.map(b=>`<a href="${esc(b.link||"#/shop?sale=1")}">${esc(b.text)}</a>`).join(" ");
}

function route(){
  const hash = location.hash || "#/";
  const main = document.getElementById("main");
  const [path, id] = hash.slice(2).split("/");
  renderBannerStrip();
  window.scrollTo(0,0);
  if (path === "" || path === "index.html") renderHome();
  else if (path === "shop") renderShop();
  else if (path === "product") renderProduct(Number(id));
  else if (path === "cart") renderCart();
  else if (path === "checkout") renderCheckout();
  else if (path === "wishlist") renderWishlist();
  else if (path === "about") renderAbout();
  else if (path === "contact") renderContact();
  else if (path === "gallery") renderGallery();
  else if (path === "admin") renderAdmin();
  else renderHome();
  document.querySelectorAll(".main-nav a").forEach(a=>{
    a.classList.toggle("active", a.getAttribute("href") === hash);
  });
}
window.addEventListener("hashchange", route);

/* mobile menu */
const menuBtn = document.getElementById("menuBtn");
menuBtn.addEventListener("click", ()=>{
  const nav = document.getElementById("mainNav");
  const open = nav.classList.toggle("open");
  menuBtn.setAttribute("aria-expanded", open);
});
document.getElementById("mainNav").addEventListener("click", e=>{
  if (e.target.tagName === "A") document.getElementById("mainNav").classList.remove("open");
});

/* header search */
document.getElementById("searchForm").addEventListener("submit", e=>{
  e.preventDefault();
  const q = document.getElementById("searchInput").value.trim();
  if (q) location.hash = "#/shop?q=" + encodeURIComponent(q);
  else location.hash = "#/shop";
});
/* shop page reads ?q — hook it into renderShop via a small patch */
const _renderShop = renderShop;
renderShop = function(){
  _renderShop();
  const q = parseQuery().q;
  if (q){
    document.getElementById("resultCount").textContent = "";
    const prods = getProducts().filter(p =>
      (p.name + " " + p.sub + " " + p.cat).toLowerCase().includes(q.toLowerCase()));
    document.getElementById("shopGrid").innerHTML = prods.length
      ? prods.map(productCard).join("")
      : `<div class="empty-state" style="grid-column:1/-1"><p>Nothing found for “${esc(q)}”.</p><a class="btn btn-outline" href="#/shop">Browse all</a></div>`;
    observeReveals();
  }
};

/* newsletter */
document.getElementById("newsletterForm").addEventListener("submit", e=>{
  e.preventDefault();
  const email = document.getElementById("nlEmail").value.trim();
  if (subscribeEmail(email)) toast("You're on the list!","success");
  else toast("You are already subscribed");
  e.target.reset();
});

/* WhatsApp order button */
const wa = document.createElement("a");
wa.className = "wa-btn";
wa.href = "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent("Hi ZARAIB! I'd like to place an order.");
wa.target = "_blank"; wa.rel = "noopener";
wa.innerHTML = `<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15L2 22l5.2-1.4A10 10 0 1 0 12 2Zm5 14.2c-.2.6-1.2 1.2-1.7 1.2-.5.1-1 .1-1.7-.1a9.6 9.6 0 0 1-4.9-4.3c-.5-.9-.8-1.9-.4-2.8.2-.4.5-.7.8-.9.2-.2.5-.2.7-.2h.5c.2 0 .4 0 .6.5l.7 1.7c.1.2 0 .4-.1.6l-.4.5c-.1.2-.2.3 0 .6.5.9 1.6 1.9 2.6 2.3.3.1.5.1.6-.1l.6-.8c.2-.2.3-.2.6-.1l1.6.8c.3.1.4.3.4.5s0 .8-.2 1.2Z"/></svg>Order on WhatsApp`;
document.body.appendChild(wa);

/* init */
document.getElementById("year").textContent = new Date().getFullYear();
updateBadges();
route();