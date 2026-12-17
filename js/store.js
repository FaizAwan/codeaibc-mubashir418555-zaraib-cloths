/* Data layer: everything persists in this browser's localStorage. */
const DB = {
  get(key, fallback){ try{ const v = localStorage.getItem("zaraib_"+key); return v ? JSON.parse(v) : fallback; }catch(e){ return fallback; } },
  set(key, val){ try{ localStorage.setItem("zaraib_"+key, JSON.stringify(val)); }catch(e){ toast("Storage is full","error"); } },
  del(key){ localStorage.removeItem("zaraib_"+key); }
};

function getProducts(){
  const custom = DB.get("products", null);
  if (custom) return custom;
  return SEED_PRODUCTS;
}
function saveProducts(list){ DB.set("products", list); }
function resetProducts(){ DB.del("products"); }

/* cart: [{pid, size, color, qty}] */
function getCart(){ return DB.get("cart", []); }
function saveCart(c){ DB.set("cart", c); updateBadges(); }
function addToCart(pid, size, color, qty){
  const cart = getCart();
  const found = cart.find(i => i.pid===pid && i.size===size && i.color===color);
  if (found) found.qty += qty; else cart.push({pid, size, color, qty});
  saveCart(cart);
  toast("Added to cart","success");
}
function cartCount(){ return getCart().reduce((s,i)=>s+i.qty,0); }
function cartSubtotal(){
  const prods = getProducts();
  return getCart().reduce((s,i)=>{
    const p = prods.find(p=>p.id===i.pid);
    return s + (p ? p.price*i.qty : 0);
  },0);
}

/* wishlist: array of product ids */
function getWishlist(){ return DB.get("wish", []); }
function toggleWish(pid){
  let w = getWishlist();
  if (w.includes(pid)) { w = w.filter(x=>x!==pid); toast("Removed from wishlist"); }
  else { w.push(pid); toast("Saved to wishlist","success"); }
  DB.set("wish", w); updateBadges();
  return w.includes(pid);
}

/* orders */
function getOrders(){ return DB.get("orders", []); }
function addOrder(order){
  const orders = getOrders();
  orders.unshift(order);
  DB.set("orders", orders);
}
function setOrderStatus(no, status){
  const orders = getOrders();
  const o = orders.find(o=>o.no===no);
  if (o){ o.status = status; DB.set("orders", orders); }
}

/* reviews per product */
function getReviews(pid){
  const all = DB.get("reviews", {});
  const p = getProducts().find(p=>p.id===pid);
  const seeded = p && p.reviews ? p.reviews : [];
  return [...(all[pid]||[]), ...seeded];
}
function addReview(pid, review){
  const all = DB.get("reviews", {});
  all[pid] = all[pid] || [];
  all[pid].unshift(review);
  DB.set("reviews", all);
}

/* gallery items */
function getGallery(){ return DB.get("gallery", SEED_GALLERY); }
function addGalleryItem(item){ const g = getGallery(); g.push(item); DB.set("gallery", g); }
function removeGalleryItem(i){ const g = getGallery(); g.splice(i,1); DB.set("gallery", g); }

/* newsletter */
function subscribeEmail(email){
  const list = DB.get("newsletter", []);
  if (list.includes(email)) return false;
  list.push(email); DB.set("newsletter", list); return true;
}

/* admin auth — default password zaraib123, changeable in admin settings */
function isAdmin(){ return DB.get("admin_logged", false); }
function adminLogin(pass){
  const correct = DB.get("admin_pass", "zaraib123");
  if (pass === correct){ DB.set("admin_logged", true); return true; }
  return false;
}
function adminLogout(){ DB.set("admin_logged", false); }
function setAdminPass(np){ DB.set("admin_pass", np); }