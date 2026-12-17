/* Admin panel: login, product CRUD, sale banners, orders with status, settings */
function renderAdmin(){
  const main = document.getElementById("main");
  if (!isAdmin()){
    main.innerHTML = `<div class="section" style="max-width:420px;margin-inline:auto">
      <h1>Owner login</h1>
      <form class="checkout-form" id="loginForm" style="margin-top:1.2rem">
        <label>Password<input type="password" id="adminPass" required placeholder="Admin password"></label>
        <button class="btn btn-dark" type="submit">Sign in</button>
        <p class="muted">Default password: zaraib123 — change it in Settings after login.</p>
      </form>
    </div>`;
    document.getElementById("loginForm").addEventListener("submit", e=>{
      e.preventDefault();
      if (adminLogin(document.getElementById("adminPass").value)){
        toast("Welcome back!","success"); renderAdmin();
      } else toast("Wrong password","error");
    });
    return;
  }
  main.innerHTML = `<div class="admin-layout">
    <nav class="admin-nav" id="adminNav">
      <button data-view="products" class="active">Products</button>
      <button data-view="orders">Orders</button>
      <button data-view="banners">Sale banners</button>
      <button data-view="settings">Settings</button>
      <button id="logoutBtn">Log out</button>
    </nav>
    <div class="admin-panel" id="adminPanel"></div>
  </div>`;
  document.getElementById("logoutBtn").onclick = ()=>{ adminLogout(); toast("Logged out"); renderAdmin(); };
  document.getElementById("adminNav").addEventListener("click", e=>{
    const b = e.target.closest("[data-view]"); if(!b) return;
    document.querySelectorAll("#adminNav button").forEach(x=>x.classList.toggle("active", x===b));
    ({products:adminProducts, orders:adminOrders, banners:adminBanners, settings:adminSettings})[b.dataset.view]();
  });
  adminProducts();
}

/* --- products --- */
function adminProducts(){
  const panel = document.getElementById("adminPanel");
  const prods = getProducts();
  panel.innerHTML = `<h2>Products (${prods.length})</h2>
    <button class="btn btn-gold" id="newProdBtn" style="margin-bottom:1rem">Add product</button>
    <div class="table-wrap"><table class="admin-table">
      <thead><tr><th>Photo</th><th>Name</th><th>Category</th><th>Price</th><th>Old price</th><th>Stock</th><th>Flags</th><th></th></tr></thead>
      <tbody>${prods.map(p=>`<tr>
        <td><img src="${zaraibImage(p,0)}" alt="" style="width:44px;border-radius:6px"></td>
        <td>${esc(p.name)}</td><td>${esc(p.cat)}</td><td>${money(p.price)}</td>
        <td>${p.oldPrice?money(p.oldPrice):"—"}</td><td>${p.stock}</td>
        <td>${p.isNew?"New ":""}${p.isBest?"Best ":""}${p.oldPrice?"Sale":""}</td>
        <td><button class="btn btn-outline" data-edit="${p.id}" style="min-height:34px;padding:.2rem .7rem">Edit</button>
            <button class="btn btn-danger" data-del="${p.id}" style="min-height:34px;padding:.2rem .7rem">Delete</button></td>
      </tr>`).join("")}</tbody>
    </table></div>`;
  panel.querySelector("#newProdBtn").onclick = ()=>adminProductForm(null);
  panel.addEventListener("click", function handler(e){
    const ed = e.target.closest("[data-edit]"), dl = e.target.closest("[data-del]");
    if (ed) adminProductForm(Number(ed.dataset.edit));
    if (dl){
      if (confirm("Delete this product?")){
        saveProducts(getProducts().filter(p=>p.id!==Number(dl.dataset.del)));
        toast("Product deleted"); adminProducts();
      }
    }
  }, {once:true});
}

function adminProductForm(id){
  const prods = getProducts();
  const p = id ? prods.find(x=>x.id===id) : {id:Date.now(), name:"", cat:"men", sub:"Kurta", price:0, oldPrice:"", stock:0, pop:50, isNew:false, isBest:false, sizes:["M","L"], colors:[{name:"Black",hex:"#1a1a1a"}], imageUrl:"", reviews:[]};
  const panel = document.getElementById("adminPanel");
  panel.innerHTML = `<h2>${id?"Edit":"Add"} product</h2>
    <form id="prodForm" class="admin-card"><div class="form-grid">
      <label>Name<input name="name" required value="${esc(p.name)}"></label>
      <label>Category<select name="cat">${CATEGORIES.map(c=>`<option value="${c.key}" ${p.cat===c.key?"selected":""}>${c.label}</option>`).join("")}</select></label>
      <label>Sub-category<input name="sub" required value="${esc(p.sub)}"></label>
      <label>Price (Rs)<input name="price" type="number" min="0" required value="${p.price}"></label>
      <label>Old price for sale (Rs, blank = none)<input name="oldPrice" type="number" min="0" value="${p.oldPrice||""}"></label>
      <label>Stock<input name="stock" type="number" min="0" required value="${p.stock}"></label>
      <label>Popularity (0–100)<input name="pop" type="number" min="0" max="100" value="${p.pop}"></label>
      <label>Sizes (comma separated)<input name="sizes" required value="${p.sizes.join(", ")}"></label>
      <label>Colours (Name:hex, comma separated)<input name="colors" required value="${p.colors.map(c=>c.name+":"+c.hex).join(", ")}"></label>
      <label>Photo URL (blank = generated image)<input name="imageUrl" value="${esc(p.imageUrl||"")}" placeholder="https://..."></label>
      <label style="display:flex;gap:.5rem;align-items:center"><input type="checkbox" name="isNew" ${p.isNew?"checked":""}> New arrival</label>
      <label style="display:flex;gap:.5rem;align-items:center"><input type="checkbox" name="isBest" ${p.isBest?"checked":""}> Best seller</label>
    </div>
    <div style="display:flex;gap:.8rem;margin-top:1.2rem;flex-wrap:wrap">
      <button class="btn btn-gold" type="submit">Save product</button>
      <button class="btn btn-outline" type="button" id="cancelEdit">Cancel</button>
    </div></form>`;
  document.getElementById("cancelEdit").onclick = adminProducts;
  document.getElementById("prodForm").addEventListener("submit", e=>{
    e.preventDefault();
    const f = new FormData(e.target);
    const updated = {...p,
      name:f.get("name").trim(), cat:f.get("cat"), sub:f.get("sub").trim(),
      price:Number(f.get("price")), oldPrice:Number(f.get("oldPrice"))||null,
      stock:Number(f.get("stock")), pop:Number(f.get("pop")),
      sizes:f.get("sizes").split(",").map(s=>s.trim()).filter(Boolean),
      colors:f.get("colors").split(",").map(s=>s.trim()).filter(Boolean).map(s=>{
        const [name,hex] = s.split(":"); return {name:name.trim(), hex:(hex||"#1a1a1a").trim()};
      }),
      imageUrl:f.get("imageUrl").trim(),
      isNew:!!f.get("isNew"), isBest:!!f.get("isBest")
    };
    const list = getProducts().filter(x=>x.id!==updated.id);
    list.push(updated);
    saveProducts(list);
    toast("Product saved","success");
    adminProducts();
  });
}

/* --- orders --- */
function adminOrders(){
  const orders = getOrders();
  const panel = document.getElementById("adminPanel");
  panel.innerHTML = `<h2>Orders (${orders.length})</h2>
    ${orders.length ? `<div class="table-wrap"><table class="admin-table">
      <thead><tr><th>Order</th><th>Date</th><th>Customer</th><th>Mobile</th><th>City</th><th>Items</th><th>Total</th><th>Payment</th><th>Status</th></tr></thead>
      <tbody>${orders.map(o=>`<tr>
        <td><strong>${esc(o.no)}</strong></td>
        <td>${new Date(o.date).toLocaleDateString()}</td>
        <td>${esc(o.name)}<br><span class="muted" style="font-size:.8rem">${esc(o.address)}</span></td>
        <td>${esc(o.phone)}</td><td>${esc(o.city)}</td>
        <td>${o.items.map(i=>esc(i.name)+" ×"+i.qty).join("<br>")}</td>
        <td>${money(o.total)}</td><td>${esc(o.pay)}</td>
        <td><select class="status-select status-${esc(o.status)}" data-order="${esc(o.no)}">
          ${["Pending","Shipped","Delivered"].map(s=>`<option ${o.status===s?"selected":""}>${s}</option>`).join("")}
        </select></td>
      </tr>`).join("")}</tbody></table></div>`
    : `<div class="empty-state"><p>No orders yet. They appear here the moment a customer checks out.</p></div>`}`;
  panel.addEventListener("change", e=>{
    const sel = e.target.closest("[data-order]");
    if (sel){ setOrderStatus(sel.dataset.order, sel.value); toast("Order "+sel.value,"success"); }
  }, {once:true});
}

/* --- banners --- */
function adminBanners(){
  const banners = DB.get("banners", []);
  const panel = document.getElementById("adminPanel");
  panel.innerHTML = `<h2>Sale & collection banners</h2>
    <p class="muted">Banners appear as a strip on the homepage top.</p>
    <form class="admin-card form-grid" id="bannerForm" style="margin-top:1rem">
      <label>Text<input name="text" required placeholder="Winter Sale — up to 30% off"></label>
      <label>Link (optional)<input name="link" placeholder="#/shop?sale=1"></label>
      <button class="btn btn-gold" type="submit" style="align-self:end">Add banner</button>
    </form>
    <div id="bannerList">${banners.map((b,i)=>`<div class="admin-card" style="display:flex;justify-content:space-between;align-items:center;gap:1rem">
      <p><strong>${esc(b.text)}</strong> <span class="muted">→ ${esc(b.link||"no link")}</span></p>
      <button class="btn btn-danger" data-delbanner="${i}">Delete</button></div>`).join("") || '<p class="muted">No banners yet.</p>'}</div>`;
  document.getElementById("bannerForm").addEventListener("submit", e=>{
    e.preventDefault();
    const f = new FormData(e.target);
    const list = DB.get("banners", []);
    list.push({text:f.get("text").trim(), link:f.get("link").trim()});
    DB.set("banners", list);
    toast("Banner added","success"); adminBanners();
  });
  document.getElementById("bannerList").addEventListener("click", e=>{
    const d = e.target.closest("[data-delbanner]");
    if (d){ const list = DB.get("banners", []); list.splice(Number(d.dataset.delbanner),1); DB.set("banners", list); adminBanners(); }
  }, {once:true});
}

/* --- settings --- */
function adminSettings(){
  const panel = document.getElementById("adminPanel");
  const subs = DB.get("newsletter", []);
  panel.innerHTML = `<h2>Settings</h2>
    <div class="admin-card">
      <h3>Change admin password</h3>
      <form class="form-grid" id="passForm">
        <label>New password<input name="np" type="password" required minlength="4"></label>
        <button class="btn btn-gold" type="submit" style="align-self:end">Update password</button>
      </form>
    </div>
    <div class="admin-card">
      <h3>Newsletter subscribers (${subs.length})</h3>
      ${subs.length?`<div class="table-wrap"><table><tbody>${subs.map(s=>`<tr><td>${esc(s)}</td></tr>`).join("")}</tbody></table></div>`:'<p class="muted">No subscribers yet.</p>'}
    </div>
    <div class="admin-card">
      <h3>Reset catalogue</h3>
      <p class="muted">Restores the original sample products. Orders, reviews and customers are kept.</p>
      <button class="btn btn-danger" id="resetBtn">Reset to sample products</button>
    </div>`;
  document.getElementById("passForm").addEventListener("submit", e=>{
    e.preventDefault();
    setAdminPass(new FormData(e.target).get("np"));
    toast("Password updated","success");
  });
  document.getElementById("resetBtn").onclick = ()=>{
    if (confirm("Replace all products with the original samples?")){
      resetProducts(); toast("Catalogue reset"); adminProducts();
    }
  };
}