/* Shop page: search, category/size/colour/price filters, sorting */
function parseQuery(){
  const q = location.hash.split("?")[1] || "";
  return Object.fromEntries(new URLSearchParams(q));
}
function renderShop(){
  const params = parseQuery();
  const prods = getProducts();
  const allColors = [...new Set(prods.flatMap(p=>p.colors.map(c=>c.name)))].sort();
  const allSizes = [...new Set(prods.flatMap(p=>p.sizes))];

  document.getElementById("main").innerHTML = `
  <div class="shop-layout">
    <aside class="filters collapsed" id="filters">
      <button class="btn btn-outline filter-toggle" id="filterToggle">Filters</button>
      <div class="filter-group">
      <fieldset><legend>Category</legend>
        <label><input type="radio" name="f-cat" value="" ${!params.cat?"checked":""}> All</label>
        ${CATEGORIES.map(c=>`<label><input type="radio" name="f-cat" value="${c.key}" ${params.cat===c.key?"checked":""}> ${c.label}</label>`).join("")}
      </fieldset>
      <fieldset><legend>Size</legend>
        ${allSizes.map(s=>`<label><input type="checkbox" class="f-size" value="${s}"> ${s}</label>`).join("")}
      </fieldset>
      <fieldset><legend>Colour</legend>
        ${allColors.map(c=>`<label><input type="checkbox" class="f-color" value="${esc(c)}"> ${esc(c)}</label>`).join("")}
      </fieldset>
      <fieldset><legend>Max price</legend>
        <label>Rs <input type="number" id="f-price" min="0" step="100" placeholder="Any" style="width:90px;padding:.4rem;border:1px solid var(--line);border-radius:6px"></label>
      </fieldset>
      <fieldset><legend>Offers</legend>
        <label><input type="checkbox" id="f-sale" ${params.sale?"checked":""}> On sale only</label>
      </fieldset>
      </div>
    </aside>
    <div>
      <div class="shop-toolbar">
        <p class="muted" id="resultCount"></p>
        <label style="display:flex;gap:.5rem;align-items:center">Sort
          <select id="sortSel">
            <option value="pop">Popularity</option>
            <option value="price-asc">Price: low to high</option>
            <option value="price-desc">Price: high to low</option>
          </select>
        </label>
      </div>
      <div class="grid products" id="shopGrid"></div>
    </div>
  </div>`;

  const apply = ()=>{
    const cat = document.querySelector("input[name=f-cat]:checked").value;
    const sizes = [...document.querySelectorAll(".f-size:checked")].map(x=>x.value);
    const colors = [...document.querySelectorAll(".f-color:checked")].map(x=>x.value);
    const maxPrice = Number(document.getElementById("f-price").value) || Infinity;
    const saleOnly = document.getElementById("f-sale").checked;
    const sort = document.getElementById("sortSel").value;
    let list = prods.filter(p=>
      (!cat || p.cat===cat) &&
      (!sizes.length || p.sizes.some(s=>sizes.includes(s))) &&
      (!colors.length || p.colors.some(c=>colors.includes(c.name))) &&
      (p.price <= maxPrice) &&
      (!saleOnly || p.oldPrice)
    );
    if (sort==="price-asc") list.sort((a,b)=>a.price-b.price);
    else if (sort==="price-desc") list.sort((a,b)=>b.price-a.price);
    else list.sort((a,b)=>b.pop-a.pop);
    document.getElementById("resultCount").textContent = list.length + " product" + (list.length===1?"":"s");
    document.getElementById("shopGrid").innerHTML = list.length
      ? list.map(productCard).join("")
      : `<div class="empty-state" style="grid-column:1/-1"><p>No products match these filters.</p><a class="btn btn-outline" href="#/shop">Clear filters</a></div>`;
    observeReveals();
  };
  document.querySelectorAll(".filters input, #sortSel").forEach(el=>el.addEventListener("change", apply));
  document.getElementById("filterToggle").addEventListener("click", ()=>{
    document.getElementById("filters").classList.toggle("collapsed");
  });
  apply();
}