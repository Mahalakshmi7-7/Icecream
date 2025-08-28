// ------- Catalog (could come from an API) -------
// ------- Helpers -------
const qs = s => document.querySelector(s);
const el = (t, props={}) => Object.assign(document.createElement(t), props);
const saveCart = (item) => localStorage.setItem("cart", JSON.stringify(item)); // single item
const getCart = () => JSON.parse(localStorage.getItem("cart") || "null");
const toast = (msg)=>{
  const t = qs("#toast");
  if(!t) return;
  t.textContent = msg;
  t.classList.add("show");
  setTimeout(()=> t.classList.remove("show"), 1400);
};

// ------- Add-to-cart listener for static HTML cards -------
document.addEventListener("click", (e)=>{
  const btn = e.target.closest(".add");
  if(!btn) return;

  const item = {
    id: btn.dataset.id,
    name: btn.dataset.name,
    price: parseInt(btn.dataset.price),
    img: btn.dataset.img
  };

  // Save only the last clicked flavor
  localStorage.setItem("cart", JSON.stringify(item));

  const t = document.querySelector("#toast");
  if(t){
    t.textContent = `${item.name} added to cart!`;
    t.classList.add("show");
    setTimeout(()=> t.classList.remove("show"), 1400);
  }
});


// ------- Cart page -------
(function mountCart(){
  const list = qs("#cartList");
  if(!list) return;

  const item = getCart();
  list.innerHTML = "";
  if(item){
    const row = el("div",{ className:"cart-row" });
    row.innerHTML = `
      <img src="${item.img}" alt="${item.name}">
      <div class="name">${item.name}</div>
      <div class="price">₹${item.price}</div>
    `;
    list.appendChild(row);
    qs("#subtotal").textContent = item.price;
  }else{
    list.innerHTML = "<p>No items yet. Go add a scoop from Home! 🍨</p>";
  }

  const payBtn = qs("#payBtn");
  if(payBtn){
    payBtn.addEventListener("click", ()=>{
      window.location.href = "payment.html";
    });
  }
})();

// ------- Payment page (mock) -------
(function mountPayment(){
  const form = qs("#paymentForm");
  if(!form) return;

  const cardInput = qs("#card");
  const expInput = qs("#exp");
  // formatting helpers
  const formatCard = v => v.replace(/\D/g,"").slice(0,16).replace(/(\d{4})(?=\d)/g,"$1 ");
  const formatExp  = v => v
    .replace(/\D/g,"").slice(0,4)
    .replace(/^(\d{0,2})(\d{0,2}).*$/,(m,mm,yy)=> (yy? `${mm}/${yy}` : mm));

  cardInput.addEventListener("input", e=> e.target.value = formatCard(e.target.value));
  expInput.addEventListener("input", e=> e.target.value = formatExp(e.target.value));

  form.addEventListener("submit", (e)=>{
    e.preventDefault();
    // show success
    const ok = qs("#success");
    ok.style.display = "block";
    // clear cart after payment
    localStorage.removeItem("cart");
    // redirect to About, then to Contact (as requested flow)
    setTimeout(()=>{ window.location.href = "about.html"; }, 1400);
  });
})();

// ------- Contact page (EmailJS) -------
// Requires EmailJS public key + service + template configured to send to spicypie780@gmail.com
(function mountContact(){
  const form = qs("#contactForm");
  if(!form) return;

  form.addEventListener("submit", async (e)=>{
    e.preventDefault();
    try{
      // TODO: replace with your EmailJS Service ID and Template ID
      const SERVICE_ID = "service_ajpbuof";
      const TEMPLATE_ID = "template_cc7906c";
      await emailjs.sendForm(SERVICE_ID, TEMPLATE_ID, form);
      qs("#contactStatus").style.display = "block";
      form.reset();
    }catch(err){
      alert("❌ Failed to send message. Configure EmailJS keys and try again.");
      console.error(err);
    }
  });
})();
