const $ = s => document.querySelector(s);
const visual = $('.visual');
const motion = matchMedia('(prefers-reduced-motion: no-preference)');
const money = cents => (cents / 100).toLocaleString('pt-BR', {style:'currency', currency:'BRL'});
const cart = new Map();
const dialog = $('dialog[aria-labelledby]');
const categories = [['Donut','Mini donuts'], ['Bolo de pote','Bolos de pote'], ['Mousse','Mousses']];
const catalog = new Map(produtos.map(product => [product.id, product]));
const storageKey = 'donuts-lovers.cart.v1';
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
  const photo=card.querySelector('img');
  select.onchange=()=>{
    const {id, image, name, price} = catalog.get(select.value);
    photo.src = 'assets/' + image;
    photo.alt = type + ' • ' + name;
    photo.classList.toggle('pink',['pink','marge','oreo','brigadeiro'].includes(id));
    if(motion.matches)photo.animate([{opacity:.1,transform:'translateY(12%) scale(.88)'},{opacity:1,transform:'none'}],{duration:420,easing:'ease-out'});
    card.querySelector('.price').textContent = price === null ? 'A consultar' : money(price);
  };
  select.onchange();
  for (const offset of [-1,1]) {
    const arrow=document.createElement('button');
    arrow.className=offset===1?'next':'prev';
    arrow.innerHTML='<svg><use href="#down"/></svg>';
    arrow.setAttribute('aria-label',title+(offset===1?' próximo sabor':' sabor anterior'));
    arrow.onclick=()=>{
      select.selectedIndex=(select.selectedIndex+offset+select.length)%select.length;
      select.onchange();
    };
    card.querySelector('.photo').append(arrow);
  }
  card.querySelector('.btn').onclick=()=>{
    change(select.value,1);
    const notice = $('#notice');
    notice.textContent = catalog.get(select.value).name + ' na sacola × ' + cart.get(select.value);
    notice.hidden = false;
    clearTimeout(confirmationTimer);
    confirmationTimer = setTimeout(() => notice.hidden = true, 1800);
  };
  $('#cards').append(card);
}
function change(id,delta){
  const qty=(cart.get(id)||0)+delta;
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
    row.innerHTML='<div>'+label+'<br><small>'+(price?money(price*qty):'Valor a consultar')+'</small></div><div class="actions"><button>−</button>'+qty+'<button>+</button></div>';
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
