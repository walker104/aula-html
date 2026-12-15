/* ===================== Migles Fit – script7.js ===================== */
'use strict';

/* ---------- Configurações (edite aqui) ---------- */
const WHATSAPP = '5511947003392';
const STORE_ADDRESS = 'Rua Valter Ribeiro Marrany, 49, Vila Santa Maria, São Paulo, SP, Brasil';
const FREE_KM = 2;          // entrega grátis até X km
const FEE_PER_KM = 2.0;     // R$ por km excedente  (AJUSTE para o seu valor)
const ROAD_FACTOR = 1.3;    // converte distância em linha reta para estimativa de trajeto

/* ---------- Dados ---------- */
const SECTIONS = [
  {cat:'Caseirinhos', desc:'Comida de verdade com aquele sabor especial de casa. Arroz, feijão e tempero caseiro.'},
  {cat:'Fit', desc:'Opções leves e equilibradas para a sua rotina.'},
  {cat:'Low Carb', desc:'Poucos carboidratos, muito sabor e proteína.'},
  {cat:'Especial', desc:'Receitas criadas para surpreender, com ingredientes selecionados.'},
  {cat:'Salgados', desc:'Pizzas funcionais, muffin e outros salgados práticos e saborosos.'},
  {cat:'Doces', desc:'Para refrescar e adoçar o dia, sem culpa.'}
];
const P = (id, cat, name, desc, price, img, extra = {}) => ({id, cat, name, desc, price, img, ...extra});
const products = [
  P('c1','Caseirinhos','Estrogonofe de frango funcional','Preparado com biomassa, servido com arroz branco e batata sauté.',19,'estrogonofe',{tag:'Mais pedido'}),
  P('c2','Caseirinhos','Peito de frango brasileirinho','Peito de frango com arroz branco, feijão carioca e purê de batata.',16,'brasileirinho'),
  P('c3','Caseirinhos','Iscas de frango acebolado','Iscas de frango acebolado com arroz branco, feijão carioca e brócolis frescos.',16.5,'iscas'),
  P('c4','Caseirinhos','Isca de carne acebolada com farofa de cuscuz funcional','Isca de carne com cebola, arroz, feijão e farofa de cuscuz funcional.',26,'iscacarne'),
  P('c5','Caseirinhos','Carne de panela','Carne cozida com arroz branco, feijão carioca, cenoura e brócolis.',18.5,'panela'),
  P('c6','Caseirinhos','Carne desfiada com arroz à grega','Carne desfiada com arroz à grega, cenoura e ervilha. Ideal para uma refeição completa.',23,'grega'),
  P('f1','Fit','Peito de frango ao curry com creme de milho','Peito de frango ao curry com creme de milho, saboroso e aromático.',26.5,'curry'),
  P('l1','Low Carb','Carne assada com couve e abóbora cremosa','Carne assada com couve e abóbora cremosa, rica em proteínas.',29.9,'assada'),
  P('e1','Especial','Nhoque de batata-doce','Nhoque de batata-doce servido com molho à bolonhesa.',19.9,'nhoque'),
  P('e2','Especial','Panqueca de cenoura com frango','Panqueca de cenoura com frango e molho nutritivo e gourmet.',23.5,'pcfrango'),
  P('e3','Especial','Panqueca de cenoura com carne','Panqueca de cenoura com carne e molho nutritivo e gourmet.',23.5,'pccarne'),
  P('e4','Especial','Panqueca de espinafre de carne','Panqueca de espinafre recheada com carne ao molho nutritivo.',23.5,'pecarne'),
  P('e5','Especial','Panqueca de espinafre de frango','Panqueca de espinafre recheada com frango ao molho nutritivo.',23.5,'pefrango'),
  P('s1','Salgados','Pizza Margherita','Massa nutritiva com fibras, psyllium, chia e linhaça.',18.5,'margherita'),
  P('s2','Salgados','Pizza de frango com mussarela zero lactose','Frango em massa nutritiva com fibras, psyllium e chia.',17.5,'pizzafrango'),
  P('s3','Salgados','Pizza de frango com catupiry saudável da Migles','Frango e catupiry em massa nutritiva com fibras e psyllium.',18.9,'catupiry'),
  P('s4','Salgados','Combo coxinha Fit','5 coxinhas de batata-doce e frango empanadas com linhaça.',24.99,null,{soldout:true,emoji:'🍗'}),
  P('s5','Salgados','Muffin salgado','Muffin proteico de grão-de-bico, frango e amêndoas. 100g.',14.9,'muffin'),
  P('d1','Doces','Açaí','Açaí 70% fruta, perfeito para refrescar seus dias quentes. Apenas 34 kcal.',13,'acai',{tag:'Novidade'}),
  P('k1','Combos','Kit Monte do Seu Jeito (200g) – 10 unidades','Pronta entrega. Praticidade no dia a dia, sem perder sabor e qualidade.',179.4,'kit200',{from:true,tag:'Pronta entrega'}),
  P('k2','Combos','Kit Monte do Seu Jeito (300g) – 10 unidades','Pronta entrega. Porções maiores para quem treina e precisa de mais energia.',242.6,'kit300',{from:true,tag:'Pronta entrega'}),
  P('k3','Combos','Combo de Pizzas','Leve para casa 5 pizzas funcionais e saborosas. Escolha os sabores.',87.5,'kitpizza',{tag:'Combo'})
];
const menuItems = products.filter(p => p.cat !== 'Combos');
const comboItems = products.filter(p => p.cat === 'Combos');

/* ---------- Utilitários ---------- */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const money = v => v.toLocaleString('pt-BR', {style:'currency', currency:'BRL'});
const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
let toastT;
function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2200); }

/* ---------- Cards ---------- */
function cardHTML(p, i = 0) {
  const photo = `<div class="ph"><span aria-hidden="true">${p.emoji || '🥗'}</span>
    ${p.img ? `<img src="img/${p.img}.jpg" alt="${p.name}" loading="lazy" onerror="this.remove()">` : ''}
    ${p.soldout ? '<span class="tag">Esgotado</span>' : p.tag ? `<span class="tag">${p.tag}</span>` : ''}</div>`;
  const action = p.soldout ? '<div class="esg">ESGOTADO</div>' : `
    <div class="buy"><div class="qty"><button data-dec aria-label="Diminuir">−</button><span>1</span><button data-inc aria-label="Aumentar">+</button></div>
    <button class="add" data-add="${p.id}">🛒 Adicionar</button></div>`;
  return `<article class="card ${p.soldout ? 'soldout' : ''}" style="animation-delay:${i * 40}ms">${photo}
    <div class="cb"><h4>${p.name}</h4><p>${p.desc}</p>
    <div class="pr">${p.from ? '<small>A partir de</small>' : ''}<strong>${money(p.price)}</strong></div>${action}</div></article>`;
}

/* ---------- Categorias, carrosséis e busca ---------- */
const slug = t => norm(t).replace(/\s+/g, '-');
let query = '';
const CATS = [
  {t:'Caseirinhos', d:'Comida de verdade com aquele sabor especial de casa.', ov:'#7a4a2e', img:'estrogonofe', go:'caseirinhos'},
  {t:'Fit', d:'Opções leves e equilibradas para a sua rotina.', ov:'#4e7a3a', img:'curry', go:'fit'},
  {t:'Low Carb', d:'Poucos carboidratos, muito sabor e proteína.', ov:'#2f4d2b', img:'assada', go:'low-carb'},
  {t:'Especial', d:'Receitas criadas para surpreender.', ov:'#8a5a32', img:'pcfrango', go:'especial'},
  {t:'Doces & Salgados', d:'Práticos e deliciosos para qualquer momento do dia.', ov:'#a0683a', img:'catupiry', go:'salgados'}
];
$('#cats').innerHTML = CATS.map(c => `
  <a href="#sec-${c.go}" class="cat" style="--ov:${c.ov}">
    <img src="img/${c.img}.jpg" alt="" loading="lazy" onerror="this.remove()">
    <h3>${c.t}</h3><p>${c.d}</p><span>→</span></a>`).join('');

const carousel = (title, desc, items, id) => `
  <div class="cwrap" id="${id}"><div class="sechead"><div><h3>${title}</h3><p>${desc}</p></div><button class="all" type="button">Ver todos</button></div>
  <div class="car"><button class="sa pv" type="button" aria-label="Anterior">‹</button>
  <div class="track">${items.map(cardHTML).join('')}</div>
  <button class="sa nx" type="button" aria-label="Próximo">›</button></div></div>`;
$('#comboBox').innerHTML = carousel('Combos & Kits', 'Pensados para facilitar o seu dia.', comboItems, 'sec-combos');

var renderMenu = function () {
  const box = $('#menuSections'), info = $('#resultInfo'), q = norm(query.trim());
  if (q) {
    const found = products.filter(p => norm(p.name + ' ' + p.desc + ' ' + p.cat).includes(q));
    info.hidden = false;
    info.textContent = found.length ? `${found.length} resultado(s) para “${query.trim()}”` : `Nenhum produto encontrado para “${query.trim()}”.`;
    box.innerHTML = found.length ? `<div class="res">${found.map(cardHTML).join('')}</div>` : '';
    return;
  }
  info.hidden = true;
  box.innerHTML = SECTIONS.map(s => carousel(s.cat, s.desc, menuItems.filter(p => p.cat === s.cat), 'sec-' + slug(s.cat))).join('');
};
/* setas e "Ver todos" */
document.addEventListener('click', e => {
  const w = e.target.closest('.cwrap'); if (!w) return;
  const tr = $('.track', w);
  if (e.target.closest('.nx')) tr.scrollBy({left: tr.clientWidth * .8, behavior:'smooth'});
  else if (e.target.closest('.pv')) tr.scrollBy({left: -tr.clientWidth * .8, behavior:'smooth'});
  else if (e.target.closest('.all')) { const o = w.classList.toggle('all-open'); e.target.textContent = o ? 'Ver menos' : 'Ver todos'; }
});
/* busca */
const clearSearch = () => { if (query) { query = ''; $('#search').value = ''; renderMenu(); } };
$('#search').addEventListener('input', e => { query = e.target.value; renderMenu(); if (query.trim()) $('#cardapio').scrollIntoView({behavior:'smooth'}); });
$('#searchForm').addEventListener('submit', e => { e.preventDefault(); $('#cardapio').scrollIntoView({behavior:'smooth'}); });
$('#searchBtn').addEventListener('click', () => { const o = $('#spanel').classList.toggle('open'); if (o) setTimeout(() => $('#search').focus(), 250); else clearSearch(); });
$$('#cats a, #nav a').forEach(a => a.addEventListener('click', clearSearch));

/* ---------- Banner (slider) ---------- */
(() => {
  const sl = $('#slides'), n = sl.children.length; let i = 0, t;
  $('#dots').innerHTML = [...Array(n)].map((_, k) => `<button aria-label="Slide ${k + 1}"></button>`).join('');
  const go = k => { i = (k + n) % n; sl.style.transform = `translateX(-${i * 100}%)`; $$('#dots button').forEach((d, j) => d.classList.toggle('on', j === i)); };
  const auto = () => { clearInterval(t); t = setInterval(() => go(i + 1), 5500); };
  $('#sPrev').addEventListener('click', () => { go(i - 1); auto(); });
  $('#sNext').addEventListener('click', () => { go(i + 1); auto(); });
  $('#dots').addEventListener('click', e => { const k = $$('#dots button').indexOf(e.target); if (k > -1) { go(k); auto(); } });
  go(0); auto();
})();
/* "Será que entrega?" e botão do banner abrem a sacola no campo de CEP */
const goShip = () => { openCart(true); setTimeout(() => $('#cep').focus(), 350); };
$('#loc').addEventListener('click', goShip);
$('[data-ship]').addEventListener('click', goShip);
/* submenus no celular */
$$('.dd > a').forEach(a => a.addEventListener('click', e => { if (innerWidth <= 760) { e.preventDefault(); a.parentElement.classList.toggle('open'); } }));

/* ---------- Quantidade e adicionar (delegação nos cards) ---------- */
document.addEventListener('click', e => {
  const card = e.target.closest('.card'); if (!card) return;
  const span = $('.qty span', card);
  if (e.target.closest('[data-inc]')) span.textContent = Math.min(20, +span.textContent + 1);
  else if (e.target.closest('[data-dec]')) span.textContent = Math.max(1, +span.textContent - 1);
  else if (e.target.closest('[data-add]')) {
    addToCart(e.target.closest('[data-add]').dataset.add, +span.textContent);
    span.textContent = 1;
  }
});

/* ---------- Sacola ---------- */
let cart = {};
try { cart = JSON.parse(localStorage.getItem('mf-cart')) || {}; } catch (_) {}
cart = Object.fromEntries(Object.entries(cart).filter(([id]) => products.some(p => p.id === id)));
let shipping = null; // {fee, km} | {fee:null} quando não foi possível calcular
const byId = id => products.find(p => p.id === id);
const subtotal = () => Object.entries(cart).reduce((s, [id, q]) => s + byId(id).price * q, 0);

function addToCart(id, n = 1) { cart[id] = (cart[id] || 0) + n; saveCart(); toast(`${n}x adicionado à sacola ✓`); }
function saveCart() { try { localStorage.setItem('mf-cart', JSON.stringify(cart)); } catch (_) {} renderCart(); }
function renderCart() {
  const ids = Object.keys(cart);
  $('#cartCount').textContent = ids.reduce((s, id) => s + cart[id], 0);
  $('#cartItems').innerHTML = ids.length ? ids.map(id => { const p = byId(id); return `
    <li><img src="img/${p.img}.jpg" alt="" onerror="this.style.visibility='hidden'"><span class="n">${p.name}</span><span class="p">${money(p.price * cart[id])}</span>
    <div class="q"><button data-d="${id}" aria-label="Diminuir">−</button><span>${cart[id]}</span><button data-i="${id}" aria-label="Aumentar">+</button><button class="rm" data-r="${id}">Remover</button></div></li>`; }).join('')
    : '<li style="display:block;text-align:center;padding:50px 0;border:0">Sua sacola está vazia 🛍️</li>';
  const sub = subtotal(), fee = shipping && shipping.fee != null ? shipping.fee : 0;
  $('#sub').textContent = money(sub);
  $('#ship').textContent = !shipping ? '—' : shipping.fee == null ? 'a confirmar' : shipping.fee === 0 ? 'Grátis' : money(shipping.fee);
  $('#tot').textContent = money(sub + fee);
}
$('#cartItems').addEventListener('click', e => {
  const t = e.target;
  if (t.dataset.i) cart[t.dataset.i]++;
  else if (t.dataset.d) { if (--cart[t.dataset.d] <= 0) delete cart[t.dataset.d]; }
  else if (t.dataset.r) delete cart[t.dataset.r];
  else return;
  saveCart();
});
$('#clear').addEventListener('click', () => { cart = {}; saveCart(); });
function openCart(o){ $('#cart').classList.toggle('open', o); $('#overlay').classList.toggle('show', o); }
$('#openCart').addEventListener('click', () => openCart(true));
$('#closeCart').addEventListener('click', () => openCart(false));
$('#overlay').addEventListener('click', () => openCart(false));
document.addEventListener('keydown', e => e.key === 'Escape' && openCart(false));

/* ---------- Frete por CEP ---------- */
let storeCoords = null;
async function geocode(q) {
  const r = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=br&q=${encodeURIComponent(q)}`);
  const j = await r.json();
  if (!j.length) throw new Error('not found');
  return {lat: +j[0].lat, lon: +j[0].lon};
}
function haversine(a, b) {
  const R = 6371, rad = d => d * Math.PI / 180;
  const dLat = rad(b.lat - a.lat), dLon = rad(b.lon - a.lon);
  const x = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
}
function shipMsg(text, cls = '') { const m = $('#shipMsg'); m.textContent = text; m.className = cls; }
async function calcShipping() {
  const cep = $('#cep').value.replace(/\D/g, '');
  if (cep.length !== 8) return shipMsg('Digite um CEP válido com 8 números.', 'err');
  shipMsg('Calculando…');
  try {
    const via = await (await fetch(`https://viacep.com.br/ws/${cep}/json/`)).json();
    if (via.erro) return shipMsg('CEP não encontrado.', 'err');
    if (!storeCoords) {
      try { storeCoords = await geocode(STORE_ADDRESS); }
      catch (_) { storeCoords = await geocode('Rua Valter Ribeiro Marrany, São Paulo, SP, Brasil'); }
    }
    let dest;
    try { dest = await geocode(`${via.logradouro}, ${via.bairro}, ${via.localidade}, ${via.uf}, Brasil`); }
    catch (_) { dest = await geocode(`${cep}, Brasil`); }
    const km = haversine(storeCoords, dest) * ROAD_FACTOR;
    const extra = Math.max(0, km - FREE_KM);
    const fee = extra === 0 ? 0 : Math.ceil(extra * FEE_PER_KM * 2) / 2;
    shipping = {fee, km};
    shipMsg(fee === 0 ? `${km.toFixed(1)} km: entrega grátis! 🎉` : `${km.toFixed(1)} km: frete de ${money(fee)} (grátis até ${FREE_KM} km).`, 'ok');
  } catch (_) {
    shipping = {fee: null};
    shipMsg('Não foi possível calcular agora. O frete será confirmado no WhatsApp.', 'err');
  }
  renderCart();
}
$('#calcShip').addEventListener('click', calcShipping);
$('#cep').addEventListener('input', e => { let v = e.target.value.replace(/\D/g, '').slice(0, 8); if (v.length > 5) v = v.slice(0, 5) + '-' + v.slice(5); e.target.value = v; shipping = null; renderCart(); });

/* ---------- Finalizar no WhatsApp ---------- */
$('#checkout').addEventListener('click', () => {
  const ids = Object.keys(cart);
  if (!ids.length) return toast('Adicione produtos à sacola primeiro');
  if (!shipping) { shipMsg('Calcule o frete com seu CEP antes de finalizar.', 'err'); return $('#cep').focus(); }
  const sub = subtotal(), fee = shipping.fee || 0;
  const feeTxt = shipping.fee == null ? 'a confirmar' : fee === 0 ? 'Grátis' : money(fee);
  const msg = [`Olá, Migles Fit! Quero fazer este pedido:`, '',
    ...ids.map(id => `• ${cart[id]}x ${byId(id).name} – ${money(byId(id).price * cart[id])}`), '',
    `Subtotal: ${money(sub)}`, `Frete: ${feeTxt}`, `*Total: ${money(sub + fee)}*`, '',
    `CEP: ${$('#cep').value} ${$('#num').value ? '• ' + $('#num').value : ''}`, `Pagamento: ${$('#pay').value}`].join('\n');
  window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
});

/* ---------- Menu mobile e navegação ---------- */
const burger = $('#burger'), nav = $('#nav');
burger.addEventListener('click', () => { const o = nav.classList.toggle('open'); burger.classList.toggle('open', o); burger.setAttribute('aria-expanded', o); });
$$('#nav a').forEach(a => a.addEventListener('click', () => { nav.classList.remove('open'); burger.classList.remove('open'); }));

/* ---------- Animações ao rolar ---------- */
const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), {threshold:.1});
$$('.adv article, .about > *, .why-grid article').forEach(el => { el.classList.add('reveal'); io.observe(el); });

/* ---------- Formulário de contato ---------- */
const form = $('#contactForm');
const bad = (el, m) => { el.classList.toggle('bad', !!m); el.nextElementSibling.textContent = m; return !m; };
form.addEventListener('submit', e => {
  e.preventDefault();
  const n = $('#fName'), p = $('#fPhone'), m = $('#fMsg'), d = p.value.replace(/\D/g, '');
  const ok = [bad(n, n.value.trim().length < 3 ? 'Informe seu nome.' : ''),
    bad(p, d.length < 10 || d.length > 11 ? 'Telefone inválido (DDD + número).' : ''),
    bad(m, m.value.trim().length < 5 ? 'Escreva uma mensagem.' : '')].every(Boolean);
  if (!ok) return;
  window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(`Olá! Sou ${n.value.trim()} (${p.value}).\n${m.value.trim()}`)}`, '_blank', 'noopener');
  form.reset(); toast('Abrimos o WhatsApp com sua mensagem ✓');
});
$('#fPhone').addEventListener('input', e => {
  e.target.value = e.target.value.replace(/\D/g, '').slice(0, 11).replace(/^(\d{2})(\d)/, '($1) $2').replace(/(\d{5})(\d{1,4})$/, '$1-$2');
});

/* ---------- Início ---------- */
$('#year').textContent = new Date().getFullYear();
renderMenu(); renderCart();

/* Esconde as setas dos carrosséis quando todos os cards já cabem na tela */
function toggleArrows() { $$('.cwrap').forEach(w => { const t = $('.track', w); $$('.sa', w).forEach(b => b.style.display = t.scrollWidth <= t.clientWidth + 4 ? 'none' : ''); }); }
addEventListener('load', toggleArrows); addEventListener('resize', toggleArrows);
const _rm = renderMenu; renderMenu = function () { _rm(); toggleArrows(); };