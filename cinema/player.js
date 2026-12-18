(() => {
  const intro = document.querySelector('#intro');
  const film = intro.querySelector('video');
  const play = document.querySelector('#replay');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let timeout;
  function finish(){
    clearTimeout(timeout);
    film.pause();
    if (intro.open) intro.close();
  }
  function start(){
    if (intro.open) return;
    film.src='assets/entrada'+(innerHeight>innerWidth?'-mobile':'')+'.mp4';
    film.muted=true;
    intro.showModal();
    timeout=setTimeout(finish,6500);
    film.play().catch(finish);
  }
  play.onclick=start;
  film.onended=film.onerror=intro.querySelector('button').onclick=finish;
  intro.oncancel=finish;
  let first=!location.hash && !reduced.matches && !navigator.connection?.saveData;
  try {
    if (sessionStorage.getItem('lovers-entry')) first=false;
    if (first) sessionStorage.setItem('lovers-entry','1');
  }catch{}
  if(first)start();

  const hero=document.querySelector('.visual');
  const stage=hero.querySelector('canvas');
  const photo=hero.querySelector('img');
  const spin=document.querySelector('#spin');
  const names=['Homer Simpsons','Marge Simpsons','Oreo','Brigadeiro'];
  const images=['pink','marge','oreo','brigadeiro'];
  let index=0, model, active=false, dragging=false, last, turn=0, visible=true;
  let timer;
  const choose=next=>{
    index=next;
    photo.src='assets/'+images[index]+'.webp';
    photo.alt='Mini donut '+names[index];
    hero.querySelector('.note span').textContent=names[index];
    document.querySelectorAll('.swatch').forEach((b,i)=>b.setAttribute('aria-pressed',i===index));
    if(model){model.flavor(index);turn=0;paint()}
    if(!reduced.matches && !active)photo.animate([{opacity:.2,transform:'translateY(-12%) rotate(-18deg)'},{opacity:1,transform:'rotate(5deg)'}],{duration:480,easing:'ease-out'});
  };
  const controls=document.querySelector('#flavors');
  images.forEach((src,i)=>{
    const button=document.createElement('button');
    button.className='swatch';
    button.innerHTML='<img src="assets/'+src+'.webp" alt="'+names[i]+'">';
    button.setAttribute('aria-pressed',i===0);
    button.onclick=()=>choose(i);
    controls.insertBefore(button,spin);
  });
  function paint(){
    model.pastry.rotation.set(-.63+.16*Math.sin(turn),turn,.28);
    model.draw();
  }
  function animate(){
    cancelAnimationFrame(timer);
    if(!visible||!active||dragging||reduced.matches)return;
    turn+=.009;
    paint();
    timer=requestAnimationFrame(animate);
  }
  new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;animate()}).observe(hero);
  const load=src=>new Promise((resolve,reject)=>{
    const tag=document.createElement('script');
    tag.src=src;tag.onload=resolve;tag.onerror=reject;document.head.append(tag);
  });
  spin.onclick=async()=>{
    if(!model){
      spin.disabled=true;
      try{
        await load('assets/three.min.js');
        await load('cinema/model.js');
        const size=Math.min(840,Math.ceil(hero.clientWidth*1.4));
        model=bakery(stage,size,Math.round(size*5/6));
        model.camera.position.z=6.15;
        model.flavor(index);
      }catch{
        spin.textContent='Ver vídeo 3D';
        spin.onclick=start;
        start();return;
      }finally{spin.disabled=false}
    }
    active=!active;
    hero.classList.toggle('live',active);
    spin.textContent=active?'Ver foto':'Girar em 3D';
    stage.hidden=!active;
    paint();animate();
  };
  stage.onpointerdown=e=>{
    stage.setPointerCapture(e.pointerId);
    dragging=true;last=e.clientX;
  };
  stage.onpointermove=e=>{
    if(!dragging)return;
    turn+=(e.clientX-last)*.018;last=e.clientX;paint()
  };
  stage.onlostpointercapture=()=>{dragging=false;animate()};
  stage.onkeydown=e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
    e.preventDefault();turn+=e.key==='ArrowRight'?.3:-.3;paint()
  };
})();
