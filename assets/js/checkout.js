/* صفحة إتمام الطلب */
document.addEventListener('DOMContentLoaded', () => {
  const cart = getCart();
  const prods = getProducts();
  const s = getSettings();

  // السلة فاضية؟ رجّعه للرئيسية
  if(!cart.length){
    toast('السلة فاضية');
    setTimeout(() => location.href = 'index.html', 700);
    return;
  }

  // ملخص الطلب
  const items = cart.map(i => ({ ...prods.find(p => p.id === i.id), qty: i.qty })).filter(p => p.id);
  const subtotal = items.reduce((a, i) => a + i.price * i.qty, 0);
  document.getElementById('sumItems').innerHTML = items.map(i => `
    <div class="sum-item">
      <span class="n">${i.name} × ${fmt(i.qty)}</span>
      <span class="p">${egp(i.price * i.qty)}</span>
    </div>`).join('');
  document.getElementById('sumSub').textContent = egp(subtotal);
  document.getElementById('sumShip').textContent = egp(s.shipping);
  document.getElementById('sumTotal').textContent = egp(subtotal + s.shipping);

  // التحقق من الفورم
  const validators = {
    fName:   v => v.trim().length >= 5,
    fPhone:  v => /^01[0-9]{9}$/.test(v.replace(/[\s-]/g, '')),
    fEmail:  v => v.trim() === '' || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()),
    fCity:   v => v.trim().length >= 2,
    fDetails:v => v.trim().length >= 10,
  };
  const fields = { fName: 'name', fPhone: 'phone', fEmail: 'email', fCity: 'city', fDetails: 'details' };

  // إزالة علامة الخطأ مع الكتابة
  Object.keys(fields).forEach(fid => {
    document.getElementById(fields[fid]).addEventListener('input', e => {
      document.getElementById(fid).classList.remove('invalid');
    });
  });

  document.getElementById('coForm').addEventListener('submit', e => {
    e.preventDefault();
    let ok = true;
    for(const [fid, input] of Object.entries(fields)){
      const val = document.getElementById(input).value;
      const valid = validators[fid](val);
      document.getElementById(fid).classList.toggle('invalid', !valid);
      if(!valid && ok){ document.getElementById(input).focus(); ok = false; }
      if(!valid) ok = false;
    }
    if(!ok){ toast('راجع الحقول المطلوبة'); return; }

    const order = createOrder({
      name:  document.getElementById('name').value.trim(),
      phone: document.getElementById('phone').value.replace(/[\s-]/g, ''),
      email: document.getElementById('email').value.trim(),
      city:  document.getElementById('city').value.trim(),
      details: document.getElementById('details').value.trim(),
      notes: document.getElementById('notes').value.trim(),
    });
    location.href = `success.html?n=${order.number}`;
  });
});
