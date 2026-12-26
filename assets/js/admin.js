/* =========================================================
   لوحة تحكم فرخة ونص
   تبويبات: المنتجات / الطلبات / المظهر / الإعدادات
   ========================================================= */

let editingProductId = null;
let editingActive = true;
let editingImages = []; // صور الجاليري للمنتج اللي بنعدله

/* ---------- الدخول ---------- */
function isAdmin(){ return sessionStorage.getItem(KEYS.session || 'broast_session') === '1'; }
function setAdmin(v){ sessionStorage.setItem(KEYS.session || 'broast_session', v ? '1' : '0'); }

function initLogin(){
  const overlay = document.getElementById('loginOverlay');
  const layout = document.getElementById('adminLayout');
  const refresh = () => {
    overlay.style.display = isAdmin() ? 'none' : 'grid';
    layout.style.display = isAdmin() ? 'flex' : 'none';
  };
  const tryLogin = () => {
    const s = getSettings();
    const val = document.getElementById('loginPass').value;
    if(val === (s.adminPassword || '1234')){
      setAdmin(true);
      document.getElementById('loginPass').value = '';
      document.getElementById('loginErr').style.display = 'none';
      refresh();
      initAdminUI();
    }else{
      document.getElementById('loginErr').style.display = 'block';
    }
  };
  document.getElementById('loginBtn').onclick = tryLogin;
  document.getElementById('loginPass').addEventListener('keydown', e => { if(e.key === 'Enter') tryLogin(); });
  document.getElementById('logoutBtn').onclick = () => { setAdmin(false); refresh(); };
  refresh();
  if(isAdmin()) initAdminUI();
}

/* ---------- التبويبات ---------- */
function initTabs(){
  document.querySelectorAll('.admin-nav button').forEach(btn => {
    btn.onclick = () => {
      document.querySelectorAll('.admin-nav button').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      ['products', 'orders', 'appearance', 'settings'].forEach(t => {
        document.getElementById('tab-' + t).style.display = btn.dataset.tab === t ? '' : 'none';
      });
    };
  });
}

/* =========================================================
   المنتجات
   ========================================================= */
function renderProductsAdmin(){
  const s = getSettings();
  const list = document.getElementById('prodList');
  const prods = getProducts();
  if(!prods.length){
    list.innerHTML = '<div class="empty-note">مفيش أصناف — اضغط "منتج جديد" للبدء</div>';
    return;
  }
  list.innerHTML = prods.map(p => `
    <div class="prod-row">
      <img src="${p.image}" alt="${p.name}">
      <div class="prod-info">
        <strong>${p.name}</strong>
        <span>${p.category}</span>
      </div>
      <div class="prod-meta">
        <span class="price">${egp(p.price)}</span>
        ${p.stock > 0 ? `<span>مخزون: ${fmt(p.stock)}</span>` : '<span style="color:var(--adm-red);">نفد المخزون</span>'}
      </div>
      <div class="prod-actions">
        <button class="toggle ${p.active ? 'on' : ''}" data-toggle="${p.id}" title="معروض/مخفي"></button>
        <button class="icon-btn" data-edit="${p.id}" title="تعديل">✏️</button>
        <button class="icon-btn del" data-del="${p.id}" title="حذف">🗑</button>
      </div>
    </div>`).join('');

  list.querySelectorAll('[data-toggle]').forEach(b => b.onclick = () => toggleProduct(b.dataset.toggle));
  list.querySelectorAll('[data-edit]').forEach(b => b.onclick = () => openProductModal(b.dataset.edit));
  list.querySelectorAll('[data-del]').forEach(b => b.onclick = () => deleteProduct(b.dataset.del));
}

function toggleProduct(id){
  const prods = getProducts();
  const p = prods.find(x => x.id === id);
  if(!p) return;
  p.active = !p.active;
  saveProducts(prods);
  toast(p.active ? `✓ ${p.name} بقى معروض` : `${p.name} اتخفى من المتجر`);
  renderProductsAdmin();
}

function deleteProduct(id){
  const p = getProduct(id);
  if(!p) return;
  if(!confirm(`متأكد إنك عايز تحذف "${p.name}"؟`)) return;
  saveProducts(getProducts().filter(x => x.id !== id));
  // شيله من السلة كمان لو موجود
  setCart(getCart().filter(i => i.id !== id));
  toast('المنتج اتحذف');
  renderProductsAdmin();
}

function openProductModal(id = null){
  editingProductId = id;
  const prods = getProducts();
  const s = getSettings();
  document.getElementById('catList').innerHTML = s.categories.map(c => `<option value="${c}">`).join('');
  const f = {
    pfName: '', pfCategory: '', pfPrice: '', pfOldPrice: '', pfStock: '', pfDesc: '',
  };
  if(id){
    const p = prods.find(x => x.id === id);
    if(!p) return;
    document.getElementById('modalTitle').textContent = 'تعديل منتج';
    f.pfName = p.name; f.pfCategory = p.category; f.pfPrice = p.price;
    f.pfOldPrice = p.oldPrice || ''; f.pfStock = p.stock; f.pfDesc = p.desc;
    document.getElementById('pfPreview').src = p.image;
    document.getElementById('pfImageData').value = '';
    editingActive = p.active;
    editingImages = [...(p.images || [])];
  }else{
    document.getElementById('modalTitle').textContent = 'منتج جديد';
    document.getElementById('pfPreview').src = '';
    document.getElementById('pfImageData').value = '';
    editingActive = true;
    editingImages = [];
  }
  renderGalleryThumbs();
  for(const [k, v] of Object.entries(f)) document.getElementById(k).value = v;
  const t = document.getElementById('pfActive');
  t.classList.toggle('on', editingActive);
  document.getElementById('productModal').classList.add('open');
}

function closeProductModal(){ document.getElementById('productModal').classList.remove('open'); }

function saveProductFromForm(e){
  e.preventDefault();
  const prods = getProducts();
  const name = document.getElementById('pfName').value.trim();
  const category = document.getElementById('pfCategory').value.trim() || 'أخرى';
  const price = parseFloat(document.getElementById('pfPrice').value) || 0;
  const oldPriceRaw = document.getElementById('pfOldPrice').value;
  const oldPrice = oldPriceRaw === '' ? null : parseFloat(oldPriceRaw);
  const stock = parseInt(document.getElementById('pfStock').value) || 0;
  const desc = document.getElementById('pfDesc').value.trim();
  let image = document.getElementById('pfImageData').value;

  if(!name || price <= 0){
    toast('اكتب الاسم والسعر الأول');
    return;
  }

  if(editingProductId){
    const p = prods.find(x => x.id === editingProductId);
    if(p){
      p.name = name; p.category = category; p.price = price;
      p.oldPrice = (oldPrice && oldPrice > price) ? oldPrice : null;
      p.stock = stock; p.desc = desc; p.active = editingActive;
      p.images = [...editingImages];
      if(image) p.image = image;
    }
    toast('✓ المنتج اتعدل');
  }else{
    if(!image){
      // صورة افتراضية لو مفيش رفع
      image = 'img/hero.jpg';
    }
    prods.unshift({
      id: 'p' + Date.now().toString(36),
      name, category, price,
      oldPrice: (oldPrice && oldPrice > price) ? oldPrice : null,
      stock, desc, image,
      images: [...editingImages],
      active: editingActive,
    });
    // ضيف التصنيف الجديد تلقائياً لو مش موجود
    const s = getSettings();
    if(!s.categories.includes(category)){
      s.categories.push(category);
      saveSettings(s);
      renderCategoriesAdmin();
      document.querySelectorAll('[data-set="storeName"]').forEach(() => {});
    }
    toast('✓ المنتج اتضاف للمتجر');
  }
  saveProducts(prods);
  closeProductModal();
  renderProductsAdmin();
}

/* ضغط الصور قبل التخزين (عشان localStorage ميتنفعش كبير) */
function readImageCompressed(file, cb, max = 900, quality = 0.82){
  const reader = new FileReader();
  reader.onload = e => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * scale);
      c.height = Math.round(img.height * scale);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      cb(c.toDataURL('image/jpeg', quality));
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}
function compressFile(file, max, quality){
  return new Promise(res => readImageCompressed(file, res, max, quality));
}

/* صور الجاليري في مودال المنتج */
function renderGalleryThumbs(){
  const wrap = document.getElementById('pfGalleryThumbs');
  if(!wrap) return;
  if(!editingImages.length){
    wrap.innerHTML = '<small style="color:var(--adm-muted);">مفيش صور إضافية لسه</small>';
    return;
  }
  wrap.innerHTML = editingImages.map((src, i) => `
    <div class="gt">
      <img src="${src}" alt="صورة ${i + 1}">
      <button type="button" data-gt-del="${i}" title="حذف">✕</button>
    </div>`).join('');
  wrap.querySelectorAll('[data-gt-del]').forEach(b => b.onclick = () => {
    editingImages.splice(+b.dataset.gtDel, 1);
    renderGalleryThumbs();
  });
}

/* =========================================================
   الطلبات
   ========================================================= */
const ORDER_STATUSES = ['جديد', 'تم التأكيد', 'في التحضير', 'في الطريق', 'مكتمل', 'ملغي'];

function renderOrdersAdmin(){
  const wrap = document.getElementById('ordersList');
  const orders = getOrders();
  if(!orders.length){
    wrap.innerHTML = '<div class="acard"><div class="empty-note">لسه مفيش طلبات — أول ما حد يطلب هيظهر هنا 🧾</div></div>';
    return;
  }
  wrap.innerHTML = orders.map(o => `
    <div class="order-card">
      <div class="order-head">
        <strong>طلب <span dir="ltr">#${o.number}</span></strong>
        <span class="date">${new Date(o.ts).toLocaleString('ar-EG')}</span>
        <select class="status" data-status="${o.number}">
          ${ORDER_STATUSES.map(st => `<option ${o.status === st ? 'selected' : ''}>${st}</option>`).join('')}
        </select>
      </div>
      <div class="order-items">
        ${o.items.map(i => `<div><span>${i.name} × ${fmt(i.qty)}</span><span>${egp(i.price * i.qty)}</span></div>`).join('')}
      </div>
      <div class="order-cust">
        <div>👤 <strong>${o.name}</strong></div>
        <div>📞 <strong dir="ltr">${o.phone}</strong></div>
        ${o.email ? `<div>📧 <strong dir="ltr">${o.email}</strong></div>` : ''}
        <div>📍 ${o.city} — ${o.details}</div>
        ${o.notes ? `<div>📝 ${o.notes}</div>` : ''}
      </div>
      <div class="order-foot">
        <div class="order-total">الإجمالي: ${egp(o.total)}</div>
        <a class="abtn secondary" href="https://wa.me/${o.phone.replace(/^0/, '20')}" target="_blank" rel="noopener">💬 كلّم العميل واتساب</a>
      </div>
    </div>`).join('');

  wrap.querySelectorAll('[data-status]').forEach(sel => sel.onchange = () => {
    const orders = getOrders();
    const o = orders.find(x => x.number == sel.dataset.status);
    if(o){ o.status = sel.value; saveOrders(orders); toast(`الطلب #${o.number} بقى: ${sel.value}`); }
  });
}

/* =========================================================
   المظهر
   ========================================================= */
function bindAppearance(){
  // نصوص عادية
  document.querySelectorAll('[data-set]').forEach(inp => {
    const path = inp.dataset.set.split('.');
    const s = getSettings();
    let v = s;
    for(const p of path) v = v && v[p];
    inp.value = v ?? '';
    inp.addEventListener('input', () => {
      const st = getSettings();
      let obj = st;
      for(let i = 0; i < path.length - 1; i++) obj = obj[path[i]];
      obj[path[path.length - 1]] = inp.value;
      saveSettings(st);
      flashSaved();
    });
  });

  // الألوان
  const s0 = getSettings();
  document.querySelectorAll('[data-color]').forEach(inp => {
    inp.value = s0.colors[inp.dataset.color];
    inp.addEventListener('input', () => {
      const s = getSettings();
      s.colors[inp.dataset.color] = inp.value;
      saveSettings(s);
      flashSaved();
    });
  });
  document.getElementById('resetColorsBtn').onclick = () => {
    const s = getSettings();
    s.colors = structuredClone(DEFAULT_SETTINGS.colors);
    saveSettings(s);
    document.querySelectorAll('[data-color]').forEach(i => i.value = s.colors[i.dataset.color]);
    toast('↺ الألوان رجعت الافتراضية');
  };

  // أيقونة اللوجو: إخفاء خانة الإيموجي لو مش emoji
  const iconSel = document.querySelector('[data-set="logoIcon"]');
  const emojiInp = document.querySelector('[data-set="logoEmoji"]');
  const syncEmoji = () => emojiInp.closest('.afield').style.opacity = iconSel.value === 'emoji' ? 1 : .4;
  iconSel.addEventListener('change', syncEmoji); syncEmoji();

  // صورة الهيرو
  document.getElementById('heroImageInput').addEventListener('change', e => {
    const file = e.target.files[0];
    if(!file) return;
    readImageCompressed(file, dataURL => {
      const s = getSettings();
      s.hero.image = dataURL;
      saveSettings(s);
      toast('✓ صورة الغلاف اتغيرت');
    });
  });

  renderFeaturesAdmin();
  renderCategoriesAdmin();
}

function renderFeaturesAdmin(){
  const s = getSettings();
  const wrap = document.getElementById('featuresEditor');
  wrap.innerHTML = s.features.map((f, i) => `
    <div class="agrid3" style="margin-bottom:.7rem;">
      <div class="afield">
        <label>أيقونة</label>
        <select data-feat-icon="${i}">
          <option value="cash" ${f.icon === 'cash' ? 'selected' : ''}>💵 كاش</option>
          <option value="truck" ${f.icon === 'truck' ? 'selected' : ''}>🚚 توصيل</option>
          <option value="flame" ${f.icon === 'flame' ? 'selected' : ''}>🔥 نار / طازة</option>
          <option value="hands" ${f.icon === 'hands' ? 'selected' : ''}>✋ يدوي / طازة</option>
        </select>
      </div>
      <div class="afield"><label>العنوان</label><input type="text" data-feat-title="${i}" value="${f.title}"></div>
      <div class="afield"><label>الوصف</label><input type="text" data-feat-desc="${i}" value="${f.desc}"></div>
    </div>`).join('');

  wrap.querySelectorAll('[data-feat-title]').forEach(inp => inp.addEventListener('input', () => {
    const st = getSettings();
    st.features[+inp.dataset.featTitle].title = inp.value;
    saveSettings(st); flashSaved();
  }));
  wrap.querySelectorAll('[data-feat-desc]').forEach(inp => inp.addEventListener('input', () => {
    const st = getSettings();
    st.features[+inp.dataset.featDesc].desc = inp.value;
    saveSettings(st); flashSaved();
  }));
  wrap.querySelectorAll('[data-feat-icon]').forEach(sel => sel.addEventListener('change', () => {
    const st = getSettings();
    st.features[+sel.dataset.featIcon].icon = sel.value;
    saveSettings(st); flashSaved();
  }));
}

function renderCategoriesAdmin(){
  const s = getSettings();
  const wrap = document.getElementById('catChips');
  wrap.innerHTML = s.categories.map((c, i) => `
    <span class="cat-chip">${c} <button data-cat-del="${i}" title="حذف">✕</button></span>`).join('');
  wrap.querySelectorAll('[data-cat-del]').forEach(b => b.onclick = () => {
    const st = getSettings();
    st.categories.splice(+b.dataset.catDel, 1);
    saveSettings(st);
    renderCategoriesAdmin();
    flashSaved();
  });
}
function addCategory(){
  const inp = document.getElementById('newCatInput');
  const val = inp.value.trim();
  if(!val) return;
  const s = getSettings();
  if(s.categories.includes(val)){ toast('التصنيف موجود بالفعل'); return; }
  s.categories.push(val);
  saveSettings(s);
  inp.value = '';
  renderCategoriesAdmin();
  toast('✓ التصنيف اتضاف');
}

/* =========================================================
   الإعدادات
   ========================================================= */
function bindSettings(){
  const s = getSettings();
  document.getElementById('waPhone').value = s.whatsapp.ownerPhone;
  document.getElementById('waKey').value = s.whatsapp.callmebotKey;
  document.getElementById('waToggle').classList.toggle('on', !!s.whatsapp.sendOnOrder);
  document.getElementById('shippingFee').value = s.shipping;

  const saveWa = () => {
    const st = getSettings();
    st.whatsapp.ownerPhone = document.getElementById('waPhone').value.replace(/[^0-9]/g, '');
    st.whatsapp.callmebotKey = document.getElementById('waKey').value.trim();
    saveSettings(st);
    flashSaved();
  };
  document.getElementById('waPhone').addEventListener('input', saveWa);
  document.getElementById('waKey').addEventListener('input', saveWa);
  document.getElementById('waToggle').onclick = () => {
    const st = getSettings();
    st.whatsapp.sendOnOrder = !st.whatsapp.sendOnOrder;
    saveSettings(st);
    document.getElementById('waToggle').classList.toggle('on', st.whatsapp.sendOnOrder);
  };
  document.getElementById('shippingFee').addEventListener('input', () => {
    const st = getSettings();
    st.shipping = parseFloat(document.getElementById('shippingFee').value) || 0;
    saveSettings(st);
    flashSaved();
  });

  // كلمة السر
  document.getElementById('newPass').addEventListener('input', () => {
    const val = document.getElementById('newPass').value;
    if(val.length >= 4){
      const st = getSettings();
      st.adminPassword = val;
      saveSettings(st);
      flashSaved();
    }
  });

  // رسالة تجربة
  document.getElementById('testWaBtn').onclick = () => {
    const st = getSettings();
    if(!st.whatsapp.ownerPhone || !st.whatsapp.callmebotKey){
      toast('اكتب رقمك والمفتاح الأول');
      return;
    }
    fetch(`https://api.callmebot.com/whatsapp.php?phone=${st.whatsapp.ownerPhone}&text=${encodeURIComponent('✓ ده اختبار من لوحة تحكم ' + st.storeName)}&apikey=${st.whatsapp.callmebotKey}`, { mode: 'no-cors' });
    toast('اتبعتت رسالة تجربة — شوف واتسابك');
  };

  // تصدير / استيراد / إعادة ضبط
  document.getElementById('exportBtn').onclick = () => {
    const data = {
      settings: getSettings(),
      products: getProducts(),
      orders: getOrders(),
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `farha-w-noss-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    toast('⬇️ النسخة اتحملت');
  };
  document.getElementById('importBtn').onclick = () => document.getElementById('importFile').click();
  document.getElementById('importFile').addEventListener('change', e => {
    const file = e.target.files[0];
    if(!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      try{
        const data = JSON.parse(ev.target.result);
        if(data.settings) saveSettings(data.settings);
        if(data.products) saveProducts(data.products);
        if(data.orders) saveOrders(data.orders);
        toast('✓ البيانات اترجعت');
        setTimeout(() => location.reload(), 800);
      }catch(err){ toast('الملف مش صالح'); }
    };
    reader.readAsText(file);
  });
  document.getElementById('resetBtn').onclick = () => {
    if(!confirm('ده هيمسح كل المنتجات والطلبات والإعدادات ويرجّع كل حاجة زي الأول. متأكد؟')) return;
    localStorage.removeItem(KEYS.settings);
    localStorage.removeItem(KEYS.products);
    localStorage.removeItem(KEYS.orders);
    localStorage.removeItem(KEYS.cart);
    toast('↺ رجعنا البيانات الافتراضية');
    setTimeout(() => location.reload(), 800);
  };
}

/* ---------- Toast "تم الحفظ" خفيف ---------- */
let saveTimer;
function flashSaved(){
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => toast('✓ تم الحفظ'), 500);
}

/* ---------- إقلاع واجهة الداشبورد بعد الدخول ---------- */
let adminInited = false;
function initAdminUI(){
  if(adminInited) return;
  adminInited = true;

  initTabs();
  renderProductsAdmin();
  renderOrdersAdmin();
  bindAppearance();
  bindSettings();

  // المودال
  document.getElementById('addProductBtn').onclick = () => openProductModal();
  document.getElementById('modalClose').onclick = closeProductModal;
  document.getElementById('modalCancel').onclick = closeProductModal;
  document.getElementById('productModal').addEventListener('click', e => {
    if(e.target === e.currentTarget) closeProductModal();
  });
  document.getElementById('productForm').addEventListener('submit', saveProductFromForm);
  document.getElementById('pfActive').onclick = function(){
    editingActive = !editingActive;
    this.classList.toggle('on', editingActive);
  };
  document.getElementById('pfImage').addEventListener('change', e => {
    const file = e.target.files[0];
    if(!file) return;
    readImageCompressed(file, dataURL => {
      document.getElementById('pfPreview').src = dataURL;
      document.getElementById('pfImageData').value = dataURL;
    });
  });
  document.getElementById('pfGallery').addEventListener('change', async e => {
    const files = [...e.target.files];
    if(!files.length) return;
    for(const f of files){
      const dataURL = await compressFile(f, 800, 0.78);
      editingImages.push(dataURL);
    }
    e.target.value = '';
    renderGalleryThumbs();
    toast(`✓ اتضافت ${fmt(files.length)} صورة للجاليري`);
  });
  document.getElementById('addCatBtn').onclick = addCategory;
  document.getElementById('newCatInput').addEventListener('keydown', e => { if(e.key === 'Enter'){ e.preventDefault(); addCategory(); } });
}

/* ---------- إقلاع الداشبورد ---------- */
document.addEventListener('DOMContentLoaded', () => {
  // شكل اللوجو في الداشبورد من الإعدادات
  const s = getSettings();
  const sideLogo = document.getElementById('sideLogo');
  const loginLogo = document.getElementById('loginLogo');
  if(s.logoIcon === 'emoji'){
    sideLogo.textContent = s.logoEmoji; loginLogo.textContent = s.logoEmoji;
  }else{
    sideLogo.innerHTML = icon('flame'); loginLogo.innerHTML = icon('flame');
  }
  document.getElementById('sideStoreName').textContent = s.storeName;
  document.getElementById('loginStoreName').textContent = s.storeName;
  document.title = 'لوحة التحكم — ' + s.storeName;

  initLogin();
});
