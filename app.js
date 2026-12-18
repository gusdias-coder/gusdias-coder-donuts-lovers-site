const $ = s => document.querySelector(s);
const visual = $('.visual');
const motion = matchMedia('(prefers-reduced-motion: no-preference)');
const money = cents => (cents / 100).toLocaleString('pt-BR', {style:'currency', currency:'BRL'});
const cart = new Map();
const dialog = $('dialog[aria-labelledby]');
const categories = [
  ['Donut','Mini donuts','donut','Mini donut de chocolate com Stikadinho'],
  ['Bolo de pote','Bolos de pote','granulado','Bolo de pote com granulado de chocolate'],
  ['Mousse','Mousses','mousse','Mousse rosa com cobertura de chocolate']
];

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

const productImages=['pink','marge','mms','oreo','churros','meio','donut','kinder','ninho','pacoca','brigadeiro','matilda','trufado','amores','bolo-oreo','bolo-nutella','bolo-morango','morango','maracuja','limao','mousse'];
for (const [type,title,img,alt] of categories) {
  const card = document.createElement('article');
  card.innerHTML = '<div class="photo"><img loading="lazy" src="assets/'+img+'.webp" alt="'+alt+'"></div><div><h3>'+title+'</h3><select aria-label="Sabor de '+type+'"></select><div class="row"><span aria-live="polite" class="price"></span><button class="btn"><svg><use href="#plus"/></svg>Adicionar</button></div></div>';
  const select = card.querySelector('select');
  produtos.forEach(([cat,name],i)=>{if(cat===type)select.add(new Option(name,i))});
  const photo=card.querySelector('img');
  select.onchange=()=>{
    const asset=productImages[select.value];
    photo.src='assets/'+asset+'.webp';
    photo.alt=type+' • '+produtos[select.value][1];
    photo.classList.toggle('pink',['pink','marge','oreo','brigadeiro'].includes(asset));
    if(motion.matches)photo.animate([{opacity:.1,transform:'translateY(12%) scale(.88)'},{opacity:1,transform:'none'}],{duration:420,easing:'ease-out'});
    const price=produtos[select.value][2];
    card.querySelector('.price').textContent=price ? money(price) : type==='Bolo de pote' ? 'R$ 10 ou R$ 15' : 'A consultar';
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
    openCart();
  };
  $('#cards').append(card);
}
function change(id,delta){
  const qty=(cart.get(id)||0)+delta;
  if(qty>0) cart.set(id,qty);
  else cart.delete(id);
  render();
}
function render(){
  const lines=[];
  let quantity=0,total=0,pending=false;
  $('#items').replaceChildren();
  for (const [id,qty] of cart) {
    const [type,name,price]=produtos[id];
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
  $('#summary').textContent=!quantity?'Sua sacola está vazia.':pending?'Valor dos itens a confirmar pelo WhatsApp.':'Subtotal dos doces • '+money(total);
  $('#send').hidden=!quantity;
  $('#send').href='https://wa.me/5551986040948?text='+encodeURIComponent('Olá, Donuts Lovers! Gostaria de encomendar:\n\n'+lines.join('\n')+'\n\nPodem confirmar a disponibilidade e o valor com entrega ou retirada?');
}
function openCart(){render();dialog.showModal()}
function syncCart(){
  $('#floating').hidden=!cart.size || $('header').getBoundingClientRect().bottom>0 || $('footer').getBoundingClientRect().top<innerHeight;
}
new IntersectionObserver(syncCart).observe($('header'));
new IntersectionObserver(syncCart).observe($('footer'));
$('#floating').onclick=$('.cart').onclick=openCart;
$('#close').onclick=()=>dialog.close();
$('#back').onclick=()=>{dialog.close();location.hash='cardapio';$('#cardapio').scrollIntoView()};
dialog.onclick=e=>{if(e.target===dialog && !dialog.matches(':hover'))dialog.close()};
