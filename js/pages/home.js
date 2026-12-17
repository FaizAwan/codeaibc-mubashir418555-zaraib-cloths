/* Homepage: hero, New Arrivals, Best Sellers, Sale */
function renderHome(){
  const prods = getProducts();
  const newArrivals = prods.filter(p=>p.isNew).slice(0,4);
  const best = [...prods].sort((a,b)=>b.pop-a.pop).slice(0,4);
  const sale = prods.filter(p=>p.oldPrice).slice(0,4);
  const heroSvg = zaraibImage({colors:[{hex:"#b08d3e"}], name:"hero"},0);

  document.getElementById("main").innerHTML = `
  <section class="hero">
    <div class="hero-copy">
      <h1>Timeless Pakistani fashion, tailored for you.</h1>
      <p>ZARAIB Cloths brings premium shalwar kameez, lawn suits, abayas and more — honest prices, quality fabric, delivered across Pakistan.</p>
      <div class="hero-actions">
        <a class="btn btn-dark" href="#/shop">Shop Now</a>
        <a class="btn btn-outline" href="#/shop?sale=1">Sale up to 30% off</a>
      </div>
    </div>
    <div class="hero-art"><img src="${heroSvg}" alt="ZARAIB fashion look — gold and black editorial style"></div>
  </section>

  ${section("New arrivals", newArrivals)}
  ${section("Best sellers", best)}
  ${section("On sale", sale, true)}

  <section class="section">
    <div class="about-grid">
      <div class="art"><img src="${zaraibImage({colors:[{hex:"#1a1a1a"}]},0)}" alt="ZARAIB atelier — black editorial fashion image"></div>
      <div>
        <h2>The ZARAIB promise</h2>
        <p class="muted" style="margin-top:.8rem">Hand-picked fabrics, careful stitching and designs that respect tradition while feeling modern. Every piece is checked before it ships to your door.</p>
        <a class="btn btn-gold" href="#/about" style="margin-top:1.2rem">Our story</a>
      </div>
    </div>
  </section>`;
  observeReveals();
}
function section(title, list, isSale){
  if (!list.length) return "";
  return `<section class="section">
    <div class="section-head">
      <h2>${title}</h2>
      <a class="link-btn" href="${isSale?"#/shop?sale=1":"#/shop"}">View all</a>
    </div>
    <div class="grid products">${list.map(productCard).join("")}</div>
  </section>`;
}