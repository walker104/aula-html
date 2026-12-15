const WHATSAPP = '5511900000000';
const FEES = [['Retirar na loja Centro',0],['Retirar na loja Jardins',0],['Entrega: Centro',6],['Entrega: Jardins',8],['Entrega: outros bairros',12]];
const state = { cart: [], filter: 'Todos', current: null };
try { const saved = JSON.parse(localStorage.getItem('gf2')); if (Array.isArray(saved)) state.cart = saved; } catch (e) {}

const $ = id => document.getElementById(id);
const money = v => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const fee = () => state.cart.length ? Number($('modo').value) : 0;
const total = () => state.cart.reduce((s, i) => s + i.v * i.q, fee());

const card = p => `<div class="item"><img src="${p.img}" alt="${p.name}"><h3>${p.name}</h3><p>${p.desc}</p>
<div class="row"><span class="p">${money(p.price)}</span><button class="or" data-id="${p.id}">Adicionar</button></div></div>`;

function renderMenu() {
  $('gc').innerHTML = MENU_PRODUCTS.filter(p => p.category === 'Combos').map(card).join('');
  $('gm').innerHTML = MENU_PRODUCTS.filter(p => p.category !== 'Combos' && ['Todos', p.category].includes(state.filter)).map(card).join('');
  $('filtros').innerHTML = ['Todos', 'Burgers', 'Porções', 'Pizzas', 'Bebidas']
    .map(n => `<button data-filter="${n}" class="${n === state.filter ? 'or' : ''}">${n}</button>`).join('');
}

function renderCart() {
  $('lista').innerHTML = state.cart.map((i, x) => `<div class="row"><span>${esc(i.n)}</span><span>
<button data-cart="${x}" data-step="-1" aria-label="Tirar um">−</button> ${i.q} <button data-cart="${x}" data-step="1" aria-label="Mais um">+</button></span><span>${money(i.v * i.q)}</span></div>`).join('')
    || '<p>Carrinho vazio. Escolha um combo ou prato acima.</p>';
  $('qtd').textContent = state.cart.reduce((s, i) => s + i.q, 0);
  $('sub').textContent = money(total() - fee());
  $('taxa').textContent = money(fee());
  $('tot').textContent = money(total());
  $('end').hidden = !Number($('modo').value);
  try { localStorage.setItem('gf2', JSON.stringify(state.cart)); } catch (e) {}
}

function addToCart(n, v) {
  const item = state.cart.find(i => i.n === n);
  item ? item.q++ : state.cart.push({ n, v, q: 1 });
  renderCart();
}

function showScreen(detail) {
  $('home-screen').hidden = detail;
  $('detail-screen').hidden = !detail;
}

function detailItem() {
  const size = $('size');
  let name = state.current.name, price = state.current.price;
  if (!size.hidden) { price += Number(size.value); name += ' ' + size.selectedOptions[0].dataset.label; }
  if ($('cheese').checked) { price += 4; name += ', + queijo'; }
  if ($('bacon').checked) { price += 5; name += ', + bacon'; }
  const obs = $('obs').value.trim();
  if (obs) name += ` (${obs})`;
  return { name, price };
}

const updatePrice = () => { $('detail-price').textContent = money(detailItem().price); };

function openDetail(p) {
  state.current = p;
  const pizza = p.category === 'Pizzas', combo = p.category === 'Combos';
  const sizes = pizza ? [['Média', 0], ['Grande', 12]] : [['Regular', 0], ['Grande', 6]];
  $('size').innerHTML = sizes.map(([l, v]) => `<option value="${v}" data-label="${l}">${l}${v ? ` (+R$ ${v})` : ''}</option>`).join('');
  $('size').hidden = $('cheese-label').hidden = combo;
  $('bacon-label').hidden = p.category !== 'Burgers';
  $('cheese').checked = $('bacon').checked = false;
  $('obs').value = '';
  $('detail-img').src = p.img;
  $('detail-img').alt = p.name;
  $('detail-name').textContent = p.name;
  $('detail-desc').textContent = p.desc;
  $('detail-spicy').hidden = !p.spicy;
  updatePrice();
  showScreen(true);
  window.scrollTo({ top: 0, behavior: 'instant' });
}

function openStores() {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', weekday: 'short', hour: 'numeric', hourCycle: 'h23' }).formatToParts(new Date());
  const get = type => parts.find(p => p.type === type).value;
  const hour = Number(get('hour'));
  return { centro: hour >= 11 && hour < 23, jardins: get('weekday') !== 'Mon' && hour >= 18 };
}

function renderStatus() {
  const s = openStores(), label = open => open ? 'aberta' : 'fechada';
  $('status').textContent = `Loja Centro: ${label(s.centro)}. Loja Jardins: ${label(s.jardins)}.`;
}

function sendOrder() {
  const mode = $('modo').selectedOptions[0].text, delivery = Number($('modo').value);
  const name = $('nome').value.trim(), address = $('end').value.trim();
  const warn = text => { $('msg').textContent = text; };
  if (!openStores()[mode.includes('loja Jardins') ? 'jardins' : 'centro']) return warn('A loja deste pedido está fechada agora.');
  if (!state.cart.length || !name || (delivery && !address)) return warn('Adicione um item e preencha nome e endereço (se for entrega).');
  const text = [`Pedido de ${name}`, ...state.cart.map(i => `${i.q}x ${i.n}`), mode, ...(delivery ? [address] : []),
    `Pagamento: ${$('pag').value}`, `Total: ${money(total())}`].join('\n');
  warn('Abrindo o WhatsApp…');
  window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`, '_blank');
}

document.addEventListener('click', e => {
  if (e.target.closest('a[href^="#"]')) showScreen(false);
  const { id, filter, cart, step } = e.target.dataset;
  if (filter) { state.filter = filter; renderMenu(); }
  if (id) {
    const p = MENU_PRODUCTS.find(x => x.id === Number(id));
    ['Combos', 'Burgers', 'Pizzas'].includes(p.category) ? openDetail(p) : addToCart(p.name, p.price);
  }
  if (cart) {
    state.cart[cart].q += Number(step);
    if (state.cart[cart].q < 1) state.cart.splice(cart, 1);
    renderCart();
  }
});
$('detail-screen').addEventListener('change', updatePrice);
$('back').addEventListener('click', () => showScreen(false));
$('add').addEventListener('click', () => { const i = detailItem(); addToCart(i.name, i.price); showScreen(false); });
$('modo').addEventListener('change', renderCart);
$('fim').addEventListener('click', sendOrder);

$('modo').innerHTML = FEES.map(([n, v]) => `<option value="${v}">${n} (${v ? money(v) : 'grátis'})</option>`).join('');
renderMenu();
renderCart();
renderStatus();
setInterval(renderStatus, 60000);
