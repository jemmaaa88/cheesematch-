// Simple site JS: product data, cart, slider, modals
const productsData = [
  {id:1,name:'Cheese Cloud',desc:'Kue keju lembut & creamy',price:48000,img:'assets/prod1.svg'},
  {id:2,name:'Matcha Dream',desc:'Kue matcha otentik Jepang',price:52000,img:'assets/prod2.svg'},
  {id:3,name:'Cheese Match Duo',desc:'Perpaduan kecil keju + matcha',price:72000,img:'assets/prod3.svg'},
  {id:4,name:'Mini Cheesecake',desc:'Porsi kecil, rasa besar',price:35000,img:'assets/prod4.svg'},
];

const el = (sel)=>document.querySelector(sel);
const productsEl = document.getElementById('products');
const cartBtn = document.getElementById('cartBtn');
const cartModal = document.getElementById('cartModal');
const cartCount = document.getElementById('cart-count');
const cartItemsEl = document.getElementById('cartItems');
const cartTotalEl = document.getElementById('cartTotal');
const checkoutBtn = document.getElementById('checkoutBtn');
const checkoutModal = document.getElementById('checkoutModal');

let cart = JSON.parse(localStorage.getItem('cheesematch_cart')||'[]');
function money(n){ return 'Rp' + n.toLocaleString('id-ID'); }

function renderProducts(){
  productsEl.innerHTML = '';
  productsData.forEach(p=>{
    const card = document.createElement('article');
    card.className='card';
    card.innerHTML = `
      <img src="${p.img}" alt="${p.name}">
      <h4>${p.name}</h4>
      <p>${p.desc}</p>
      <div style="display:flex;gap:8px;align-items:center">
        <div class="price">${money(p.price)}</div>
        <div style="margin-left:auto">
          <button class="btn" onclick="addToCart(${p.id})">Tambah</button>
        </div>
      </div>
    `;
    productsEl.appendChild(card);
  });
}

function addToCart(id){
  const prod = productsData.find(x=>x.id===id);
  const exists = cart.find(x=>x.id===id);
  if(exists){ exists.qty++; } else { cart.push({...prod,qty:1}); }
  persistCart();
  animateCart();
}

function persistCart(){ localStorage.setItem('cheesematch_cart', JSON.stringify(cart)); renderCartCount(); }

function renderCartCount(){ cartCount.textContent = cart.reduce((s,i)=>s+i.qty,0); }

function renderCart(){
  if(cart.length===0) cartItemsEl.innerHTML = '<p>Keranjang kosong — ayo tambahkan kue favoritmu!</p>';
  else{
    cartItemsEl.innerHTML = '';
    cart.forEach(item=>{
      const row = document.createElement('div');
      row.style.display='flex';row.style.gap='10px';row.style.alignItems='center';row.style.marginBottom='8px';
      row.innerHTML = `<div style="width:60px"><img src="${item.img}" style="width:100%;border-radius:8px"></div>
        <div style="flex:1"><strong>${item.name}</strong><div style="font-size:13px;color:#666">${money(item.price)} x ${item.qty}</div></div>
        <div style="display:flex;flex-direction:column;gap:6px">
          <button class="btn" onclick="changeQty(${item.id},1)">+</button>
          <button class="btn" onclick="changeQty(${item.id},-1)">-</button>
        </div>`;
      cartItemsEl.appendChild(row);
    });
  }
  cartTotalEl.textContent = money(cart.reduce((s,i)=>s + i.price * i.qty, 0));
}

function changeQty(id, delta){
  const idx = cart.findIndex(x=>x.id===id);
  if(idx===-1) return;
  cart[idx].qty += delta;
  if(cart[idx].qty<=0) cart.splice(idx,1);
  persistCart(); renderCart();
}

function animateCart(){
  cartBtn.animate([{transform:'scale(1)'},{transform:'scale(1.08)'},{transform:'scale(1)'}],{duration:350});
}

cartBtn.addEventListener('click', ()=>{ cartModal.setAttribute('aria-hidden','false'); renderCart(); });
document.getElementById('closeCart').addEventListener('click', ()=>cartModal.setAttribute('aria-hidden','true'));
checkoutBtn.addEventListener('click', ()=>{ if(cart.length===0){ alert('Keranjang kosong!'); return } cartModal.setAttribute('aria-hidden','true'); checkoutModal.setAttribute('aria-hidden','false'); });

document.getElementById('closeCheckout').addEventListener('click', ()=>checkoutModal.setAttribute('aria-hidden','true'));
document.getElementById('cancelCheckout').addEventListener('click', ()=>checkoutModal.setAttribute('aria-hidden','true'));

document.getElementById('checkoutForm').addEventListener('submit', (e)=>{
  e.preventDefault();
  const f = new FormData(e.target);
  // Simulate order success
  const summary = {
    name: f.get('name'),
    phone: f.get('phone'),
    address: f.get('address'),
    note: f.get('note'),
    items: cart,
    total: cart.reduce((s,i)=>s+i.price*i.qty,0)
  };
  // clear cart and show message
  cart = []; persistCart();
  checkoutModal.setAttribute('aria-hidden','true');
  alert('Terima kasih! Pesananmu telah diterima.\nTotal: ' + money(summary.total));
});

// Slider behavior
(function initSlider(){
  const slides = document.querySelectorAll('.hero-slider .slide');
  let idx = 0, timer;
  function show(i){
    slides.forEach(s=>s.classList.remove('active'));
    slides[i].classList.add('active');
  }
  function next(){ idx = (idx+1)%slides.length; show(idx); }
  function prev(){ idx = (idx-1+slides.length)%slides.length; show(idx); }
  document.querySelector('.slide-next').addEventListener('click', ()=>{ next(); resetTimer(); });
  document.querySelector('.slide-prev').addEventListener('click', ()=>{ prev(); resetTimer(); });
  function resetTimer(){ clearInterval(timer); timer = setInterval(next,4000); }
  show(idx); resetTimer();
})();

// Small utilities
document.getElementById('year').textContent = new Date().getFullYear();
renderProducts();
renderCartCount();
