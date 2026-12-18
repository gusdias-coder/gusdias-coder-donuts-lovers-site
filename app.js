const $ = s => document.querySelector(s);
const visual = $('.visual');
const motion = matchMedia('(prefers-reduced-motion: no-preference)');
const money = cents => (cents / 100).toLocaleString('pt-BR', {style:'currency', currency:'BRL'});
const cart = new Map();
const dialog = $('dialog[aria-labelledby]');
const categories = [['Donut','Mini donuts'], ['Bolo de pote','Bolos de pote'], ['Mousse','Mousses']];
const catalog = new Map(produtos.map(product => [product.id, product]));
const storageKey = 'donuts-lovers.cart.v1';
const soundKey = 'donuts-lovers.sound.v1';
let soundEnabled = true;
try { soundEnabled = localStorage.getItem(soundKey) !== 'off'; } catch { /* Som temporário nesta sessão. */ }
const flavorSound = new Audio('assets/audio/swish-94707.mp3');
flavorSound.preload = 'auto';
flavorSound.volume = .22;
let audioContext;
let lastSound = -Infinity;
function playUiSound(kind) {
  if (!soundEnabled || performance.now() - lastSound < 140) return;
  lastSound = performance.now();
  if (kind === 'flavor') {
    flavorSound.pause();
    flavorSound.currentTime = 0;
    flavorSound.play().catch(() => {});
    return;
  }
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    audioContext ||= new AudioContextClass();
    if (audioContext.state === 'suspended') audioContext.resume();
    const now = audioContext.currentTime;
    const notes = kind === 'add' ? [[660,0,.09],[880,.08,.13]] : [[740,0,.07]];
    for (const [frequency, delay, length] of notes) {
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(frequency, now + delay);
      gain.gain.setValueAtTime(.0001, now + delay);
      gain.gain.exponentialRampToValueAtTime(kind === 'add' ? .045 : .018, now + delay + .012);
      gain.gain.exponentialRampToValueAtTime(.0001, now + delay + length);
      oscillator.connect(gain).connect(audioContext.destination);
      oscillator.start(now + delay);
      oscillator.stop(now + delay + length + .01);
    }
  } catch { /* Audio is optional and may be unavailable in the browser. */ }
}

try {
  const saved = JSON.parse(localStorage.getItem(storageKey) || '{}');
  for (const [id, quantity] of Object.entries(saved)) {
    if (catalog.has(id) && Number.isSafeInteger(quantity) && quantity > 0) {
      cart.set(id, quantity);
    }
  }
} catch {
  // A sacola também funciona com armazenamento bloqueado.
}
let confirmationTimer;
const soundToggle = $('#sound-toggle');
function updateSoundToggle() {
  soundToggle.setAttribute('aria-pressed', String(soundEnabled));
  soundToggle.setAttribute('aria-label', soundEnabled ? 'Desativar efeitos sonoros' : 'Ativar efeitos sonoros');
  soundToggle.querySelector('span').textContent = soundEnabled ? 'Som ligado' : 'Som desligado';
}
updateSoundToggle();
soundToggle.addEventListener('click', () => {
  soundEnabled = !soundEnabled;
  if (!soundEnabled) { flavorSound.pause(); flavorSound.currentTime = 0; }
  try { localStorage.setItem(soundKey, soundEnabled ? 'on' : 'off'); } catch { /* Preferência apenas nesta sessão. */ }
  updateSoundToggle();
});

for (const [x,y,angle,c] of [[4,30,22,0],[28,2,64,1],[91,76,32,2],[98,38,112,0],[21,96,50,3],[48,98,133,0],[2,66,59,2],[99,16,-26,1],[48,-5,-41,3]]) {
  const sprinkle = document.createElement('i');
  sprinkle.className='confetti';
  sprinkle.style.cssText='left:'+x+'%;top:'+y+'%;--angle:'+angle+'deg;--color:'+['#ff4289','#ffe22a','#fff','#8354cb'][c];
  visual.append(sprinkle);
}
visual.onpointermove = e => {
  if (!motion.matches || e.pointerType!=='mouse') return;
  const rect = visual.getBoundingClientRect();
  visual.style.setProperty('--x', (0.5-(e.clientY-rect.top)/rect.height)*22+'deg');
  visual.style.setProperty('--y', ((e.clientX-rect.left)/rect.width-0.5)*28+'deg');
};
visual.onpointerleave = () => visual.removeAttribute('style');
$('.strip div').innerHTML = ('<span>'+['Mini donuts','Bolos de pote','Mousses','Feitos à mão'].map(t=>t+'<svg><use href="#spark"/></svg>').join('')+'</span>').repeat(6);
function menu(open){
  $('#links').classList.toggle('open',open);
  $('#toggle').setAttribute('aria-expanded',open);
}
document.addEventListener('click',e=>menu(!!e.target.closest('#toggle') && !$('#links').classList.contains('open')));
document.addEventListener('keydown',e=>{if(e.key==='Escape') menu(false)});

for (const [type,title] of categories) {
  const card = document.createElement('article');
  card.innerHTML = '<div class="photo"><img loading="lazy" alt=""></div><div><h3>'+title+'</h3><select aria-label="Sabor de '+type+'"></select><div class="row"><span aria-live="polite" class="price"></span><button class="btn"><svg><use href="#plus"/></svg>Adicionar</button></div></div>';
  const select = card.querySelector('select');
  for (const product of produtos) {
    if (product.type === type) select.add(new Option(product.name, product.id));
  }
  const quantityControl = document.createElement('div');
  quantityControl.className = 'quantity-control';
  quantityControl.innerHTML = '<label>Quantidade<input type="number" inputmode="numeric" min="1" step="1" value="1" required></label><div class="quantity-presets" aria-label="Quantidades rápidas"><button type="button">10</button><button type="button">25</button><button type="button">50</button><button type="button">100</button></div><p class="selection-total" aria-live="polite"></p>';
  card.querySelector('select').after(quantityControl);
  const quantityInput = quantityControl.querySelector('input');
  quantityInput.setAttribute('aria-label','Quantidade de '+title);
  function updateSelection() {
    const qty = Number(quantityInput.value);
    const price = catalog.get(select.value).price;
    quantityInput.setCustomValidity(Number.isSafeInteger(qty) && qty > 0 ? '' : 'Informe uma quantidade inteira a partir de 1.');
    quantityControl.querySelector('.selection-total').textContent = quantityInput.validity.valid
      ? qty + (qty === 1 ? ' unidade' : ' unidades') + ' · ' + (price === null ? 'Valor a consultar' : money(qty * price))
      : 'Informe uma quantidade inteira a partir de 1.';
    quantityControl.querySelectorAll('button').forEach(button => button.setAttribute('aria-pressed',String(Number(button.textContent) === qty)));
  }
  quantityInput.addEventListener('input',updateSelection);
  quantityControl.querySelectorAll('button').forEach(button => {
    button.addEventListener('click',() => { quantityInput.value = button.textContent; updateSelection(); });
  });
  let photo=card.querySelector('img');
  let imageRequest = 0;
  let lastIndex = select.selectedIndex;
  let buttonTimer;
  const addButton = card.querySelector('.btn');
  const addLabel = addButton.innerHTML;
  async function showFlavor(direction, withSound = false) {
    lastIndex = select.selectedIndex;
    updateSelection();
    if (withSound) playUiSound('flavor');
    const request = ++imageRequest;
    const {id, image, name, price} = catalog.get(select.value);
    card.querySelector('.price').textContent = price === null ? 'A consultar' : money(price);
    addButton.innerHTML = addLabel;
    addButton.classList.remove('added');
    clearTimeout(buttonTimer);
    const loaded = new Image();
    loaded.alt = type + ' • ' + name;
    loaded.classList.toggle('pink',['pink','marge','oreo','brigadeiro'].includes(id));
    loaded.src = 'assets/' + image;

    const animate = motion.matches && photo.hasAttribute('src');
    let exit;
    if (animate) {
      // Start from the current position even when a tap interrupts the entrance.
      const style = getComputedStyle(photo);
      const start = {opacity:style.opacity, transform:style.transform};
      photo.getAnimations().forEach(animation => animation.cancel());
      exit = photo.animate([start, {
        opacity:0, transform:'translateX(' + (-12 * direction) + '%)'
      }], {duration:130, easing:'ease-in', fill:'forwards'});
    }
    const ready = loaded.decode().catch(() => {
      loaded.removeAttribute('src');
      loaded.alt = 'Foto indisponível • ' + name;
    });
    await Promise.all([ready, exit?.finished.catch(() => {})]);
    if (request !== imageRequest) return;
    photo.replaceWith(loaded);
    photo = loaded;
    if (animate && motion.matches) {
      photo.animate([
        {opacity:0, transform:'translateX(' + (16 * direction) + '%)'},
        {opacity:1, transform:'translateX(0)'}
      ], {duration:310, easing:'cubic-bezier(.16,1,.3,1)'});
      for (const side of [-1, 1]) {
        const star = document.createElement('span');
        star.className = 'flavor-star';
        star.setAttribute('aria-hidden','true');
        star.style.left = side < 0 ? '16%' : '78%';
        star.style.top = side < 0 ? '22%' : '12%';
        photo.after(star);
        star.animate([
          {opacity:0, transform:'translateY(12px) rotate(-30deg)'},
          {opacity:1, offset:.3},
          {opacity:0, transform:'translateY(-18px) rotate(40deg)'}
        ], {duration:460, delay:side === direction ? 0 : 70, fill:'both'})
          .finished.finally(() => star.remove());
      }
    }
  }
  select.onchange = () => showFlavor(select.selectedIndex < lastIndex ? -1 : 1, true);
  showFlavor(1);
  for (const offset of [-1,1]) {
    const arrow=document.createElement('button');
    arrow.className=offset===1?'next':'prev';
    arrow.innerHTML='<svg><use href="#down"/></svg>';
    arrow.setAttribute('aria-label',title+(offset===1?' próximo sabor':' sabor anterior'));
    arrow.onclick=()=>{
      select.selectedIndex=(select.selectedIndex+offset+select.length)%select.length;
      showFlavor(offset, true);
    };
    card.querySelector('.photo').append(arrow);
  }
  card.querySelector('.btn').onclick=()=>{
    updateSelection();
    if (!quantityInput.reportValidity()) return;
    const added = Number(quantityInput.value);
    playUiSound('add');
    change(select.value,added);
    const notice = $('#notice');
    notice.textContent = added + ' × ' + catalog.get(select.value).name + ' adicionado ao pedido. Total deste sabor: ' + cart.get(select.value) + '.';
    notice.hidden = false;
    clearTimeout(confirmationTimer);
    confirmationTimer = setTimeout(() => notice.hidden = true, 1800);
    clearTimeout(buttonTimer);
    addButton.classList.remove('added');
    addButton.innerHTML = '<svg viewBox="0 0 24 24"><path d="m5 12 4 4L19 6"/></svg>Adicionado';
    addButton.classList.add('added');
    buttonTimer = setTimeout(() => {
      addButton.innerHTML = addLabel;
      addButton.classList.remove('added');
    }, 1300);
    if (motion.matches) {
      document.querySelectorAll('.cart-confetti').forEach(particle => particle.remove());
      const bounds = addButton.getBoundingClientRect();
      for (let index = 0; index < 8; index++) {
        const particle = document.createElement('i');
        particle.className = 'cart-confetti';
        particle.style.left = bounds.left + bounds.width / 2 + 'px';
        particle.style.top = bounds.top + bounds.height / 2 + 'px';
        particle.style.background = ['#ff438b', '#ffdb32', '#68cbff', '#9adf72'][index % 4];
        document.body.append(particle);
        const angle = index * Math.PI / 4;
        particle.animate([
          {opacity:1, transform:'translate(0,0) rotate(0deg)'},
          {opacity:0, transform:'translate(' + Math.cos(angle) * 80 + 'px,' + (Math.sin(angle) * 65 - 15) + 'px) rotate(160deg)'}
        ], {duration:550, easing:'cubic-bezier(.15,.65,.35,1)'})
          .finished.then(() => particle.remove()).catch(() => particle.remove());
      }
      const target = $('#floating').hidden ? $('.cart') : $('#floating');
      for (const element of [addButton, target]) {
        element.getAnimations().forEach(animation => animation.cancel());
        element.animate([
          {transform:'translateY(0)'},
          {transform:'translateY(-6px)', offset:.38},
          {transform:'translateY(0)'}
        ], {duration:420, easing:'cubic-bezier(.2,.8,.3,1)'});
      }
      notice.getAnimations().forEach(animation => animation.cancel());
      notice.animate([{opacity:0, transform:'translateY(14px)'}, {opacity:1, transform:'translateY(0)'}], {duration:240});
    }
  };
  $('#cards').append(card);
}
function change(id,delta){
  const qty=(cart.get(id)||0)+delta;
  if (!Number.isSafeInteger(qty)) return;
  if(qty>0) cart.set(id,qty);
  else cart.delete(id);
  try {
    localStorage.setItem(storageKey, JSON.stringify(Object.fromEntries(cart)));
  } catch {
    // Navegação privada pode impedir a gravação.
  }
  render();
}
function render(){
  const lines=[];
  let quantity=0,total=0,pending=false;
  $('#items').replaceChildren();
  for (const [id,qty] of cart) {
    const {type,name,price} = catalog.get(id);
    const label=type+' • '+name;
    quantity+=qty;
    if(price) total+=price*qty;
    else pending=true;
    lines.push(qty+'x '+label);
    const row=document.createElement('div');
    row.className='row';
    row.innerHTML='<div>'+label+'<br><small>'+(price?money(price*qty):'Valor a consultar')+'</small></div><div class="actions"><button>−</button><input type="number" inputmode="numeric" min="1" step="1" required value="'+qty+'"><button>+</button></div>';
    const input = row.querySelector('input');
    input.setAttribute('aria-label','Quantidade de '+label);
    input.onchange=()=>{
      const next = Number(input.value);
      if (!Number.isSafeInteger(next) || next < 1) { input.value = qty; return; }
      change(id,next-qty);
      $('#items [data-key="'+id+'"] input')?.focus();
    };
    row.querySelectorAll('button').forEach((btn,index)=>{
      btn.setAttribute('aria-label',(index?'Adicionar um ':'Retirar um ')+label);
      btn.onclick=()=>{
        change(id,index?1:-1);

        ($('#items [data-key="'+id+'"]')?.querySelectorAll('button')[index] || $('#back')).focus();
      };
    });
    row.dataset.key=id;
    $('#items').append(row);
  }
  $('#count').textContent=quantity;
  $('#floating span').textContent='('+quantity+')';
  syncCart();
  const summary = [];
  if (!quantity) summary.push('Sua sacola está vazia.');
  if (quantity) summary.push(quantity + (quantity === 1 ? ' unidade no pedido.' : ' unidades no pedido.'));
  if (total) summary.push('Subtotal dos doces com preço definido • ' + money(total));
  if (pending) summary.push('Confirme os valores a consultar pelo WhatsApp.');
  $('#summary').textContent = summary.join(' ');
  $('#send').hidden=!quantity;
  $('#send').href='https://wa.me/5551986040948?text='+encodeURIComponent('Olá, Donuts Lovers! Gostaria de encomendar:\n\n'+lines.join('\n')+'\n\nPodem confirmar a disponibilidade e o valor com entrega ou retirada?');
}
function openCart(){
  $('#notice').hidden = true;
  render();
  dialog.showModal();
}
function syncCart(){
  $('#floating').hidden = !cart.size || $('.cart').getBoundingClientRect().bottom > 0;
  document.body.classList.toggle('has-order', cart.size > 0);
}
new IntersectionObserver(syncCart).observe($('.cart'));
render();
$('#floating').onclick=$('.cart').onclick=openCart;
$('#close').onclick=()=>dialog.close();
$('#back').onclick=()=>{dialog.close();location.hash='cardapio';$('#cardapio').scrollIntoView()};
dialog.onclick=e=>{if(e.target===dialog && !dialog.matches(':hover'))dialog.close()};
