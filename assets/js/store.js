/* =========================================================
   فَرْخَة وَنُص — طبقة البيانات والمنطق المشترك (متجر بروستد)
   البيانات كلها محفوظة في localStorage (لحد ما ننقلها لـ Firebase)
   المفاتيح:
     broast_settings  — إعدادات المطعم والألوان والنصوص
     broast_products  — المنيو (المنتجات)
     broast_cart      — سلة الطلبات
     broast_orders    — الطلبات
     broast_session   — جلسة الداشبورد (sessionStorage)
   ========================================================= */

const KEYS = {
  settings: 'broast_settings_v1',
  products: 'broast_products_v1',
  cart:     'broast_cart_v1',
  orders:   'broast_orders_v1',
  session:  'broast_session',
};

/* ---------- البيانات الافتراضية (السيد داتا) ---------- */
const DEFAULT_SETTINGS = {
  storeName: 'فرخة ونص',
  logoText: 'فرخة ونص',
  logoIcon: 'flame', // flame | emoji نص
  logoEmoji: '🍗',
  colors: {
    bg: '#FFFFFF',
    surface: '#F6F2F0',
    primary: '#D62828',
    gold: '#FFC72C',
    dark: '#101010',
    ink: '#1C1C1C',
  },
  hero: {
    badge: 'بروستد طازة ومقرمش على أصوله',
    title1: 'بروستد مقرمش',
    title2: 'على أصوله',
    subtitle: 'فراخ طازة بتتبل كل يوم وتتقلي في زيت نضيف — نص فرخة، فرخة كاملة، أو وجبة عائلية تفرح البيت كله وتوصلك سخنة لحد باب البيت.',
    cta: 'اطلب دلوقتي',
    image: 'img/hero.jpg',
  },
  features: [
    { icon: 'cash',   title: 'الدفع عند الاستلام',    desc: 'مش هتدفع غير لما الأكل يوصلك' },
    { icon: 'truck',  title: 'توصيل سريع وسخن',       desc: 'بنوصلك لحد باب البيت من غير ما يبرد' },
    { icon: 'flame',  title: 'مقرمش من بره وطري من جوه', desc: 'تتبيلة خاصة وزيت نضيف بيتغير كل يوم' },
  ],
  texts: {
    productsTitle: 'المنيو',
    productsSubtitle: 'اختار وجبتك المفضلة وهنجهزهالك طازة على طول.',
    relatedTitle: 'حاجات تانية تجربها',
    cartTitle: 'سلة الطلبات',
    checkoutTitle: 'إتمام الطلب',
    checkoutSub: 'الدفع عند الاستلام.',
    footerDesc: 'مطعم فرخة ونص — بروستد مقرمش على أصوله، بيتقلي طازة لما تطلب ويوصلك سخن لحد باب البيت.',
    successTitle: 'طلبك وصلنا!',
  },
  categories: ['بروستد', 'وجبات', 'ساندوتشات', 'مقبلات', 'مشروبات'],
  shipping: 50,
  whatsapp: {
    ownerPhone: '',      // برقم دولي بدون +، مثال: 201012345678
    callmebotKey: '',    // مفتاح CallMeBot
    sendOnOrder: true,   // إرسال إشعار تلقائي عند الطلب
  },
  adminPassword: '1234',
  orderCounter: 1000,
};

const SEED_PRODUCTS = [
  {
    id: 'broast-half',
    name: 'نصف فرخة بروستد',
    category: 'بروستد',
    price: 150, oldPrice: 175, stock: 30,
    desc: 'نص فرخة بروستد متتبلة على أصولها ومقرمشة من بره وطرية من جوه، بتقدم مع عيش وثومية وكول سلو صغير.',
    image: 'img/broast-half.jpg',
    images: ['img/broast-whole.jpg', 'img/family-meal.jpg'], active: true,
  },
  {
    id: 'broast-whole',
    name: 'فرخة بروستد كاملة',
    category: 'بروستد',
    price: 270, oldPrice: 300, stock: 20,
    desc: 'فرخة كاملة بروستد مقرمشة على أصولها، تكفي فردين أو تلاتة مع عيش وثومية وكول سلو.',
    image: 'img/broast-whole.jpg',
    images: ['img/broast-half.jpg', 'img/family-meal.jpg'], active: true,
  },
  {
    id: 'family-meal',
    name: 'وجبة بروستد عائلية',
    category: 'وجبات',
    price: 380, oldPrice: 430, stock: 15,
    desc: '١٢ قطعة بروستد + بطاطس وسط + كول سلو + ٤ عيش + تومية — وجبة تكفي ٤ أفراد وتفرح البيت كله.',
    image: 'img/family-meal.jpg',
    images: ['img/wings.jpg', 'img/fries.jpg', 'img/coleslaw.jpg'], active: true,
  },
  {
    id: 'strips-meal',
    name: 'وجبة استريبس بروستد',
    category: 'وجبات',
    price: 135, oldPrice: 150, stock: 35,
    desc: '٥ قطع استريبس صدور دجاج طرية بخلطة البروستد المقرمشة + بطاطس + كول سلو + عيش + تومية.',
    image: 'img/strips.jpg',
    images: ['img/bites.jpg', 'img/garlic.jpg'], active: true,
  },
  {
    id: 'zinger',
    name: 'ساندوتش زنجر',
    category: 'ساندوتشات',
    price: 70, oldPrice: 80, stock: 50,
    desc: 'صدر فراخ مقرمش حار شوية مع صوص الزنجر والخس والجبنة في عيش بريوش طازة.',
    image: 'img/zinger.jpg',
    images: ['img/fries.jpg', 'img/garlic.jpg'], active: true,
  },
  {
    id: 'broast-sandwich',
    name: 'ساندوتش بروستد فرنساوي',
    category: 'ساندوتشات',
    price: 75, oldPrice: null, stock: 45,
    desc: 'قطع بروستد مقرمشة مع كول سلو وصوص الثومية في عيش فرنساوي طازة مقرمش من بره.',
    image: 'img/broast-sandwich.jpg',
    images: ['img/fries.jpg', 'img/coleslaw.jpg'], active: true,
  },
  {
    id: 'fries',
    name: 'بطاطس مقرمشة',
    category: 'مقبلات',
    price: 35, oldPrice: null, stock: 80,
    desc: 'بطاطس مقلية مقرمشة بالملح والفلفل، سخنة وجاهزة تغمسها في الكاتشب.',
    image: 'img/fries.jpg',
    images: ['img/fries-2.jpg', 'img/fries-3.jpg'], active: true,
  },
  {
    id: 'coleslaw',
    name: 'كول سلو',
    category: 'مقبلات',
    price: 25, oldPrice: null, stock: 60,
    desc: 'سلطة كرنب وجزر بالمايونيز والصوص الخاص، منعشة وبتكمل طعم البروستد.',
    image: 'img/coleslaw.jpg',
    images: [], active: true,
  },
  {
    id: 'garlic',
    name: 'صوص ثومية (تومية)',
    category: 'مقبلات',
    price: 15, oldPrice: null, stock: 100,
    desc: 'صوص الثومية البيتي بالثوم الطازج والليمون — اللي مش هتعرف تاكل البروستد من غيره.',
    image: 'img/garlic.jpg',
    images: [], active: true,
  },
  {
    id: 'wings',
    name: 'هوت وينجز حارة (٨ قطع)',
    category: 'مقبلات',
    price: 95, oldPrice: 110, stock: 35,
    desc: 'أجنحة فراخ متتبلة بالشطة والصوص الحار ومشوية على الجريل، مع صوص رانش بارد.',
    image: 'img/wings.jpg',
    images: [], active: true,
  },
  {
    id: 'lemonade',
    name: 'ليموناضة بالنعناع',
    category: 'مشروبات',
    price: 35, oldPrice: null, stock: 70,
    desc: 'ليمون طازج معصور في اللحظة مع نعناع وثلج مجروش — منعشة جداً مع البروستد.',
    image: 'img/lemonade.jpg',
    images: ['img/lemonade-2.jpg'], active: true,
  },
  {
    id: 'shake',
    name: 'ميلك شيك شوكولاتة',
    category: 'مشروبات',
    price: 55, oldPrice: 65, stock: 40,
    desc: 'ميلك شيك شوكولاتة كريمة بالآيس كريم والكريمة المخفوقة وقطع الشوكولاتة.',
    image: 'img/shake.jpg',
    images: [], active: true,
  },
];

/* ---------- قراءة/كتابة localStorage ---------- */
function dbGet(key, def){
  try{
    const raw = localStorage.getItem(key);
    return raw === null ? def : JSON.parse(raw);
  }catch(e){ return def; }
}
function dbSet(key, val){ try{ localStorage.setItem(key, JSON.stringify(val)); }catch(e){ console.warn('storage error', e); } }

/* ---------- الإعدادات ---------- */
function getSettings(){
  const saved = dbGet(KEYS.settings, null);
  if(!saved) return structuredClone(DEFAULT_SETTINGS);
  // دمج سطحي + دمج للكائنات المتداخلة عشان الإضافات الجديدة ماتبقاش undefined
  const s = structuredClone(DEFAULT_SETTINGS);
  for(const k of Object.keys(saved)){
    if(saved[k] && typeof saved[k] === 'object' && !Array.isArray(saved[k]) && typeof s[k] === 'object' && !Array.isArray(s[k])){
      s[k] = Object.assign(s[k], saved[k]);
    }else{
      s[k] = saved[k];
    }
  }
  return s;
}
function saveSettings(s){ dbSet(KEYS.settings, s); }

/* ---------- المنتجات ---------- */
function getProducts(){
  const raw = dbGet(KEYS.products, null) || structuredClone(SEED_PRODUCTS);
  // توحيد الشكل: كل منتج ليه جاليري صور
  return raw.map(p => ({ ...p, images: Array.isArray(p.images) ? p.images : [] }));
}
function saveProducts(p){ dbSet(KEYS.products, p); }
function getProduct(id){ return getProducts().find(p => p.id === id) || null; }

/* ---------- التنسيق ---------- */
function fmt(n){ return Number(n || 0).toLocaleString('ar-EG'); }
function egp(n){ return fmt(n) + ' ج.م'; }

/* ---------- أيقونات SVG ---------- */
const ICONS = {
  flame: '<svg viewBox="0 0 24 24"><path d="M12 2c.7 3.2-.6 5-2.1 6.7C8.2 10.7 6.5 12.6 6.5 16a5.5 5.5 0 0 0 11 0c0-1.7-.6-3-1.3-4.2-.3 1-.9 1.8-1.8 2.3.4-3.6-1-6.6-2.4-8.4A11 11 0 0 0 12 2z"/></svg>',
  cash: '<svg viewBox="0 0 24 24"><rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6 10v.01M18 14v.01"/></svg>',
  truck: '<svg viewBox="0 0 24 24"><path d="M1 8a1 1 0 0 1 1-1h11v9H1z"/><path d="M13 10h4.2a2 2 0 0 1 1.7 1l2.1 3.3V17H13z"/><circle cx="6" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/></svg>',
  hands: '<svg viewBox="0 0 24 24"><path d="M7 11.5V6a1.5 1.5 0 0 1 3 0v4"/><path d="M10 10V4.5a1.5 1.5 0 0 1 3 0V10"/><path d="M13 10.5V6a1.5 1.5 0 0 1 3 0v6"/><path d="M16 12l1.6-2a1.4 1.4 0 0 1 2.3 1.5c-.9 2.3-2 4.4-3.2 5.8A5.6 5.6 0 0 1 12.2 20H11a5 5 0 0 1-5-5v-3.5"/></svg>',
  cart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M1 1h4l2.6 13.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L23 6H6"/></svg>',
  check: '<svg viewBox="0 0 24 24"><path d="M4 12.5l5.5 5.5L20 6.5"/></svg>',
  trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2m3 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/></svg>',
};
function icon(name){ return ICONS[name] || ICONS.flame; }

/* ---------- تطبيق الإعدادات على الصفحة (ألوان + نصوص) ---------- */
function applySettings(){
  const s = getSettings();
  const r = document.documentElement.style;
  r.setProperty('--bg', s.colors.bg);
  r.setProperty('--surface', s.colors.surface);
  r.setProperty('--primary', s.colors.primary);
  r.setProperty('--gold', s.colors.gold);
  r.setProperty('--dark', s.colors.dark);
  r.setProperty('--ink', s.colors.ink);

  // النصوص الموجودة عليها data-s
  document.querySelectorAll('[data-s]').forEach(el => {
    const path = el.dataset.s.split('.');
    let v = s;
    for(const p of path) v = v && v[p];
    if(typeof v === 'string') el.textContent = v;
  });

  // اللوجو
  const logoIcon = document.querySelector('.logo-icon');
  if(logoIcon){
    if(s.logoIcon === 'emoji'){ logoIcon.textContent = s.logoEmoji; logoIcon.querySelector('svg')?.remove(); }
    else{ logoIcon.innerHTML = icon('flame'); }
    logoIcon.style.background = s.colors.primary;
  }
  const logoText = document.querySelector('.logo-text');
  if(logoText) logoText.textContent = s.logoText;
  document.title = s.storeName + ' — بروستد مقرمش على أصوله';

  // صورة الهيرو (بإخبارها مباشرة عشان مسار الصورة يحترم مسار الصفحة)
  const hero = document.querySelector('.hero');
  if(hero){
    hero.style.backgroundImage =
      `linear-gradient(to left, rgba(12,10,10,.93), rgba(12,10,10,.62) 52%, rgba(12,10,10,.18)), url('${s.hero.image}')`;
    hero.style.backgroundSize = 'cover';
    hero.style.backgroundPosition = 'center';
    hero.style.backgroundRepeat = 'no-repeat';
  }

  // المميزات
  document.querySelectorAll('.feature').forEach((el, i) => {
    const f = s.features[i];
    if(!f) return;
    const ic = el.querySelector('.feature-icon');
    if(ic){
      if(f.icon && !ICONS[f.icon]){ ic.textContent = f.icon; ic.querySelector('svg')?.remove(); }
      else{ ic.innerHTML = icon(f.icon); }
    }
    const t = el.querySelector('h3'); if(t) t.textContent = f.title;
    const d = el.querySelector('p'); if(d) d.textContent = f.desc;
  });

  // التصنيفات (الشيبس)
  const chips = document.querySelector('.filter-row');
  if(chips && !chips.dataset.built){
    chips.innerHTML = '';
    mkChip('الكل', 'all', true);
    s.categories.forEach(c => mkChip(c, c, false));
    chips.dataset.built = '1';
  }
  function mkChip(label, val, active){
    const b = document.createElement('button');
    b.className = 'chip' + (active ? ' active' : '');
    b.textContent = label;
    b.dataset.cat = val;
    b.onclick = () => {
      document.querySelectorAll('.filter-row .chip').forEach(c => c.classList.remove('active'));
      b.classList.add('active');
      renderProductsGrid(val);
    };
    chips.appendChild(b);
  }
}

/* ---------- السلة ---------- */
function getCart(){ return dbGet(KEYS.cart, []); }
function setCart(c){ dbSet(KEYS.cart, c); updateCartBadge(); }
function cartCount(){ return getCart().reduce((a, i) => a + i.qty, 0); }
function cartSubtotal(){
  const prods = getProducts();
  return getCart().reduce((a, i) => {
    const p = prods.find(x => x.id === i.id);
    return a + (p ? p.price * i.qty : 0);
  }, 0);
}
function addToCart(id, qty = 1){
  const p = getProduct(id);
  if(!p || !p.active || p.stock <= 0) return false;
  const cart = getCart();
  const item = cart.find(i => i.id === id);
  const inCart = item ? item.qty : 0;
  const max = p.stock;
  const newQty = Math.min(inCart + qty, max);
  if(item) item.qty = newQty; else cart.push({ id, qty: newQty });
  setCart(cart);
  toast(`✓ اتضاف للسلة: ${p.name}`);
  return true;
}
function setCartQty(id, qty){
  let cart = getCart();
  const p = getProduct(id);
  if(p) qty = Math.min(qty, p.stock);
  if(qty <= 0) cart = cart.filter(i => i.id !== id);
  else{
    const item = cart.find(i => i.id === id);
    if(item) item.qty = qty;
  }
  setCart(cart);
  renderCartDrawer();
}
function removeFromCart(id){ setCart(getCart().filter(i => i.id !== id)); renderCartDrawer(); }
function updateCartBadge(){
  document.querySelectorAll('.cart-badge').forEach(b => {
    const n = cartCount();
    b.textContent = fmt(n);
    b.style.display = n > 0 ? 'grid' : 'none';
  });
}

/* ---------- درج السلة ---------- */
function openCart(){
  renderCartDrawer();
  document.getElementById('cartDrawer')?.classList.add('open');
  document.getElementById('drawerBackdrop')?.classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closeCart(){
  document.getElementById('cartDrawer')?.classList.remove('open');
  document.getElementById('drawerBackdrop')?.classList.remove('open');
  document.body.style.overflow = '';
}
function renderCartDrawer(){
  const wrap = document.getElementById('drawerItems');
  if(!wrap) return;
  const s = getSettings();
  const cart = getCart();
  const prods = getProducts();
  const head = document.querySelector('[data-s="texts.cartTitle"]')?.closest('.drawer-head');
  const countP = head?.querySelector('p');
  if(countP) countP.textContent = `${fmt(cartCount())} صنف في السلة`;
  if(!cart.length){
    wrap.innerHTML = '<div class="drawer-empty">السلة فاضية — اطلب أكلك المفضل 🍗</div>';
  }else{
    wrap.innerHTML = cart.map(i => {
      const p = prods.find(x => x.id === i.id);
      if(!p) return '';
      return `
      <div class="drawer-item">
        <img class="di-img" src="${p.image}" alt="${p.name}">
        <div class="di-info">
          <div class="di-top">
            <h4 class="di-name">${p.name}</h4>
            <button class="di-del" title="حذف" onclick="removeFromCart('${p.id}')">${icon('trash')}</button>
          </div>
          <div class="di-price">${egp(p.price)}</div>
          <div class="di-qty" dir="ltr">
            <button onclick="setCartQty('${p.id}', ${i.qty + 1})">+</button>
            <span>${fmt(i.qty)}</span>
            <button onclick="setCartQty('${p.id}', ${i.qty - 1})">−</button>
          </div>
        </div>
      </div>`;
    }).join('');
  }
  const t = document.getElementById('drawerTotal');
  if(t) t.textContent = egp(cartSubtotal());
}

/* ---------- شبكة المنتجات (الصفحة الرئيسية) ---------- */
function productCardHTML(p){
  const hasDiscount = p.oldPrice && p.oldPrice > p.price;
  const out = p.stock <= 0;
  return `
  <article class="product-card">
    <a class="arch arch-img" href="product.html?id=${p.id}" style="aspect-ratio:4/3;">
      <img src="${p.image}" alt="${p.name}" loading="lazy">
      ${hasDiscount ? '<span class="discount-badge">خصم</span>' : ''}
      ${out ? '<span class="discount-badge" style="background:var(--ink);inset-inline-start:auto;inset-inline-end:14px;">نفدت</span>' : ''}
    </a>
    <div class="card-body">
      <span class="card-cat">${p.category}</span>
      <h3 class="card-name"><a href="product.html?id=${p.id}">${p.name}</a></h3>
      <p class="card-desc">${p.desc}</p>
      <div class="card-foot">
        ${out
          ? '<span class="out-of-stock-tag">غير متوفر حالياً</span>'
          : ''}
        <div class="price">${hasDiscount ? `<del>${egp(p.oldPrice)}</del> ` : ''}${fmt(p.price)} <span class="unit">ج.م</span></div>
        ${out ? '' : `<button class="btn btn-outline btn-sm add-cart-btn" data-id="${p.id}">${icon('cart')} أضف للسلة</button>`}
      </div>
    </div>
  </article>`;
}
function renderProductsGrid(cat = 'all'){
  const grid = document.getElementById('productsGrid');
  if(!grid) return;
  let prods = getProducts().filter(p => p.active);
  if(cat && cat !== 'all') prods = prods.filter(p => p.category === cat);
  grid.innerHTML = prods.length
    ? prods.map(productCardHTML).join('')
    : '<div class="empty-msg">مفيش أصناف في التصنيف ده لسه 🍗</div>';
  grid.querySelectorAll('.add-cart-btn').forEach(b => {
    b.onclick = () => addToCart(b.dataset.id, 1);
  });
}

/* ---------- الطلبات ---------- */
function getOrders(){ return dbGet(KEYS.orders, []); }
function saveOrders(o){ dbSet(KEYS.orders, o); }

function createOrder(customer){
  const s = getSettings();
  const cart = getCart();
  const prods = getProducts();
  const items = cart.map(i => {
    const p = prods.find(x => x.id === i.id);
    return { id: i.id, name: p.name, price: p.price, qty: i.qty, image: p.image };
  });
  const subtotal = items.reduce((a, i) => a + i.price * i.qty, 0);
  const shipping = s.shipping;
  const order = {
    number: s.orderCounter || 1000,
    ts: Date.now(),
    status: 'جديد',
    items, subtotal, shipping, total: subtotal + shipping,
    name: customer.name, phone: customer.phone,
    email: customer.email || '',
    city: customer.city, details: customer.details, notes: customer.notes,
  };
  // عداد الطلبات
  s.orderCounter = (s.orderCounter || 1000) + 1;
  saveSettings(s);
  // حفظ الطلب
  const orders = getOrders();
  orders.unshift(order);
  saveOrders(orders);
  // خصم المخزون
  prods.forEach(p => {
    const it = items.find(i => i.id === p.id);
    if(it) p.stock = Math.max(0, p.stock - it.qty);
  });
  saveProducts(prods);
  // تفريغ السلة
  setCart([]);
  // إشعار واتساب تلقائي (CallMeBot)
  if(s.whatsapp.sendOnOrder) notifyOwnerWhatsApp(order);
  return order;
}

function orderMessage(o){
  const s = getSettings();
  const lines = [];
  lines.push(`🍗 طلب جديد من ${s.storeName}`);
  lines.push(`رقم الطلب: #${o.number}`);
  lines.push('————————');
  o.items.forEach(i => lines.push(`${fmt(i.qty)}× ${i.name} — ${egp(i.price * i.qty)}`));
  lines.push('————————');
  lines.push(`المجموع: ${egp(o.subtotal)}`);
  lines.push(`الشحن: ${egp(o.shipping)}`);
  lines.push(`*الإجمالي: ${egp(o.total)}* (كاش عند الاستلام)`);
  lines.push('————————');
  lines.push(`الاسم: ${o.name}`);
  lines.push(`الموبايل: ${o.phone}`);
  if(o.email) lines.push(`الإيميل: ${o.email}`);
  lines.push(`العنوان: ${o.city} — ${o.details}`);
  if(o.notes) lines.push(`ملاحظات: ${o.notes}`);
  const url = location.href.split('?')[0].replace(/(checkout|success)\.html$/, '');
  if(url.startsWith('http')) lines.push(`\n🔗 ${url}`);
  return lines.join('\n');
}

/* CallMeBot: يبعت رسالة واتساب لصاحب المتجر تلقائياً */
function notifyOwnerWhatsApp(order){
  const s = getSettings();
  const w = s.whatsapp;
  if(!w.ownerPhone || !w.callmebotKey) return;
  const phone = w.ownerPhone.replace(/[^0-9]/g, '');
  const msg = orderMessage(order);
  const url = `https://api.callmebot.com/whatsapp.php?phone=${phone}&text=${encodeURIComponent(msg)}&apikey=${encodeURIComponent(w.callmebotKey)}`;
  // no-cors: الطلب بيوصل للسيرفر حتى لو المتصفح مش قادر يقرا الرد
  fetch(url, { mode: 'no-cors' }).catch(() => console.warn('CallMeBot request failed'));
}

function waOwnerLink(text){
  const phone = getSettings().whatsapp.ownerPhone.replace(/[^0-9]/g, '');
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}

/* ---------- Toast ---------- */
let toastTimer;
function toast(msg){
  let el = document.querySelector('.toast');
  if(!el){
    el = document.createElement('div');
    el.className = 'toast';
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
}

/* ---------- إقلاع الصفحة المشترك ---------- */
document.addEventListener('DOMContentLoaded', () => {
  applySettings();
  updateCartBadge();

  // الهيدر عند السكرول
  const header = document.querySelector('.site-header');
  if(header){
    const onScroll = () => header.classList.toggle('scrolled', scrollY > 10);
    addEventListener('scroll', onScroll); onScroll();
  }

  // زرار السلة
  document.querySelectorAll('.cart-btn').forEach(b => b.onclick = openCart);
  document.getElementById('drawerClose')?.addEventListener('click', closeCart);
  document.getElementById('drawerBackdrop')?.addEventListener('click', closeCart);

  // أيقونات السلة في الفوتر/الهيدر (SVG بدل الإيموجي)
  document.querySelectorAll('.cart-svg').forEach(el => el.innerHTML = icon('cart'));
});
