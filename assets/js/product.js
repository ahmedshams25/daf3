/* صفحة المنتج الواحد */
document.addEventListener('DOMContentLoaded', () => {
  const wrap = document.getElementById('productPage');
  const id = new URLSearchParams(location.search).get('id');
  const p = getProduct(id);
  if(!p || !p.active){
    toast('الصنف مش موجود');
    setTimeout(() => location.href = 'index.html', 800);
    return;
  }
  document.title = p.name + ' — ' + getSettings().storeName;

  const out = p.stock <= 0;
  const hasDiscount = p.oldPrice && p.oldPrice > p.price;
  let qty = 1;

  // الجاليري: الصورة الرئيسية + الصور الإضافية (من غير تكرار)
  const gallery = [p.image, ...(p.images || [])].filter((src, i, arr) => src && arr.indexOf(src) === i);
  const thumbsHTML = gallery.length > 1 ? `
    <div class="pd-thumbs">
      ${gallery.map((src, i) => `
        <button class="pd-thumb ${i === 0 ? 'active' : ''}" data-src="${src}" title="صورة ${fmt(i + 1)}">
          <img src="${src}" alt="${p.name} — صورة ${fmt(i + 1)}">
        </button>`).join('')}
    </div>` : '';

  wrap.innerHTML = `
    <div class="pd-gallery">
      <div class="arch pd-arch arch-img">
        <img src="${p.image}" alt="${p.name}" id="pdMainImg">
        ${hasDiscount ? '<span class="discount-badge">خصم</span>' : ''}
      </div>
      ${thumbsHTML}
    </div>
    <div>
      <span class="pd-cat">${p.category}</span>
      <h1 class="pd-name">${p.name}</h1>
      <div class="price pd-price">${hasDiscount ? `<del>${egp(p.oldPrice)}</del> ` : ''}${fmt(p.price)} <span class="unit">ج.م</span></div>
      <p class="pd-desc">${p.desc}</p>
      <p class="pd-stock">${out
        ? '<span class="out">غير متوفر حالياً</span>'
        : `<span class="in">متوفر</span> — الكمية: ${fmt(p.stock)}`}</p>
      <div class="pd-buy">
        <div class="qty" dir="ltr">
          <button id="qMinus">−</button>
          <span id="qVal">١</span>
          <button id="qPlus">+</button>
        </div>
        <button class="btn btn-primary" id="addBtn" ${out ? 'disabled' : ''}>
          <span class="cart-svg" style="display:inline-flex;width:18px;height:18px;"></span> أضف للسلة
        </button>
      </div>
      <div class="pd-note">الدفع عند الاستلام، والتوصيل لحد باب البيت — والأكل بيوصلك سخن.</div>
    </div>`;

  // تبديل الصورة بالضغط على الصور المصغّرة
  const mainImg = document.getElementById('pdMainImg');
  wrap.querySelectorAll('.pd-thumb').forEach(btn => {
    btn.onclick = () => {
      mainImg.src = btn.dataset.src;
      wrap.querySelectorAll('.pd-thumb').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    };
  });

  const qVal = document.getElementById('qVal');
  const upd = () => qVal.textContent = fmt(qty);
  document.getElementById('qMinus').onclick = () => { if(qty > 1){ qty--; upd(); } };
  document.getElementById('qPlus').onclick = () => { if(qty < p.stock){ qty++; upd(); } };
  document.getElementById('addBtn').onclick = () => {
    if(addToCart(p.id, qty)) openCart();
  };

  // ---------- اقتراحات تانية (نفس التصنيف الأول ثم باقي المتجر) ----------
  const allActive = getProducts().filter(x => x.active && x.id !== p.id);
  const sameCat = allActive.filter(x => x.category === p.category);
  const others = allActive.filter(x => x.category !== p.category);
  const suggestions = [...sameCat, ...others].slice(0, 3);
  if(suggestions.length){
    const section = document.getElementById('relatedSection');
    const grid = document.getElementById('relatedGrid');
    grid.innerHTML = suggestions.map(productCardHTML).join('');
    grid.querySelectorAll('.add-cart-btn').forEach(b => b.onclick = () => addToCart(b.dataset.id, 1));
    section.style.display = '';
  }
});
