/* Cart, checkout and order confirmation */
const DELIVERY_CHARGE = 250;

function renderCart(){
  const cart = getCart();
  const prods = getProducts();
  const main = document.getElementById("main");
  if (!cart.length){
    main.innerHTML = `<div class="empty-state"><h1>Your cart is empty</h1><p>Add some beautiful pieces to get started.</p><a class="btn btn-dark" href="#/shop">Continue shopping</a></div>`;
    return;
  }
  main.innerHTML = `<div class="cart-page">
    <h1 style="margin-bottom:1.2rem">Shopping cart</h1>
    <div class="cart-cols">
      <div class="cart-list" id="cartList"></div>
      <aside class="cart-summary" id="cartSummary"></aside>
    </div>
  </div>`;
  const draw = ()=>{
    const c = getCart();
    const subtotal = cartSubtotal();
    document.getElementById("cartList").innerHTML = c.map(i=>{
      const p = prods.find(p=>p.id===i.pid); if(!p) return "";
      return `<div class="cart-item">
        <a href="#/product/${p.id}"><img src="${zaraibImage(p,0)}" alt="${esc(p.name)}"></a>
        <div>
          <a href="#/product/${p.id}"><strong>${esc(p.name)}</strong></a>
          <p class="muted">${esc(i.size)} · ${esc(i.color)}</p>
          <p class="price">${money(p.price)}</p>
          <div class="qty" style="margin-top:.4rem">
            <button data-dec="${i.pid},${esc(i.size)},${esc(i.color)}" aria-label="Decrease">−</button>
            <span>${i.qty}</span>
            <button data-inc="${i.pid},${esc(i.size)},${esc(i.color)}" aria-label="Increase">+</button>
          </div>
        </div>
        <div style="text-align:right">
          <p class="price">${money(p.price*i.qty)}</p>
          <button class="remove" data-rem="${i.pid},${esc(i.size)},${esc(i.color)}">Remove</button>
        </div>
      </div>`;
    }).join("");
    document.getElementById("cartSummary").innerHTML = `
      <h3>Order summary</h3>
      <div class="row"><span>Subtotal</span><span>${money(subtotal)}</span></div>
      <div class="row"><span>Delivery</span><span>${money(DELIVERY_CHARGE)}</span></div>
      <div class="row total"><span>Total</span><span>${money(subtotal+DELIVERY_CHARGE)}</span></div>
      <a class="btn btn-gold" href="#/checkout" style="width:100%;margin-top:1rem">Proceed to checkout</a>
      <a class="link-btn" href="#/shop" style="display:block;text-align:center;margin-top:.8rem">Continue shopping</a>`;
  };
  document.getElementById("cartList").addEventListener("click", e=>{
    const key = (btn)=>btn.dataset.inc||btn.dataset.dec||btn.dataset.rem;
    const b = e.target.closest("[data-inc],[data-dec],[data-rem]"); if(!b) return;
    const [pidS, size, color] = key(b).split(",");
    const pid = Number(pidS);
    let c = getCart();
    const item = c.find(i=>i.pid===pid && i.size===size && i.color===color);
    if (b.dataset.inc) item.qty++;
    if (b.dataset.dec) item.qty--;
    if (b.dataset.rem || item.qty<=0) c = c.filter(i=>i!==item);
    saveCart(c); draw();
  });
  draw();
}

function renderCheckout(){
  const cart = getCart();
  const main = document.getElementById("main");
  if (!cart.length){ renderCart(); return; }
  const subtotal = cartSubtotal();
  const total = subtotal + DELIVERY_CHARGE;
  main.innerHTML = `<div class="cart-page">
    <h1 style="margin-bottom:1.2rem">Checkout</h1>
    <div class="cart-cols">
      <form class="checkout-form" id="checkoutForm">
        <label>Full name<input name="name" required maxlength="60" placeholder="e.g. Ahmed Khan"></label>
        <label>Mobile number<input name="phone" required pattern="[0-9+\- ]{10,15}" placeholder="03xx-xxxxxxx" inputmode="tel"></label>
        <label>City<input name="city" required maxlength="40" placeholder="e.g. Lahore"></label>
        <label>Complete address<textarea name="address" required rows="3" maxlength="200" placeholder="House, street, area"></textarea></label>
        <fieldset><legend style="font-weight:600;margin-bottom:.5rem">Payment method</legend>
          <div class="pay-options">
            <label><input type="radio" name="pay" value="Cash on Delivery" checked> Cash on Delivery</label>
            <label><input type="radio" name="pay" value="JazzCash"> JazzCash</label>
            <label><input type="radio" name="pay" value="Easypaisa"> Easypaisa</label>
          </div>
        </fieldset>
        <button class="btn btn-gold" type="submit">Place order — ${money(total)}</button>
      </form>
      <aside class="cart-summary">
        <h3>Your order</h3>
        ${cart.map(i=>{const p=getProducts().find(p=>p.id===i.pid); return p?`<div class="row"><span>${esc(p.name)} × ${i.qty}</span><span>${money(p.price*i.qty)}</span></div>`:"";}).join("")}
        <div class="row"><span>Delivery</span><span>${money(DELIVERY_CHARGE)}</span></div>
        <div class="row total"><span>Total</span><span>${money(total)}</span></div>
      </aside>
    </div>
  </div>`;

  document.getElementById("checkoutForm").addEventListener("submit", e=>{
    e.preventDefault();
    const f = new FormData(e.target);
    const order = {
      no: "ZB-" + Date.now().toString().slice(-6),
      name: f.get("name").trim(),
      phone: f.get("phone").trim(),
      city: f.get("city").trim(),
      address: f.get("address").trim(),
      pay: f.get("pay"),
      items: getCart().map(i=>{const p=getProducts().find(p=>p.id===i.pid); return {name:p.name, size:i.size, color:i.color, qty:i.qty, price:p.price};}),
      subtotal, delivery: DELIVERY_CHARGE, total,
      date: new Date().toISOString(),
      status: "Pending"
    };
    addOrder(order);
    saveCart([]);
    renderConfirmation(order);
  });
}

function renderConfirmation(order){
  document.getElementById("main").innerHTML = `<div class="confirm-box">
    <h1>Order confirmed</h1>
    <p class="order-no">${esc(order.no)}</p>
    <p>Thank you, ${esc(order.name)}! Your order of <strong>${money(order.total)}</strong> (${money(order.subtotal)} items + ${money(order.delivery)} delivery) is confirmed.</p>
    <p class="muted" style="margin-top:.6rem">Payment: ${esc(order.pay)} · Estimated delivery: 3–5 working days in ${esc(order.city)}.</p>
    <a class="btn btn-dark" style="margin-top:1.5rem" href="#/shop">Continue shopping</a>
  </div>`;
}