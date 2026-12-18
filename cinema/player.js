(() => {
  const intro = document.querySelector('#intro');
  const film = intro.querySelector('video');
  const play = document.querySelector('#replay');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const resume = document.createElement('button');
  resume.className = 'intro-resume';
  resume.textContent = 'Reproduzir abertura';
  resume.hidden = true;
  intro.append(resume);
  resume.onclick = () => {
    film.play().then(() => resume.hidden = true).catch(() => resume.hidden = false);
  };
  let timeout, run=0;
  function finish(){
    run++;
    clearTimeout(timeout);
    film.pause();
    if(intro.open) intro.close();
  }
  function start(){
    if(intro.open)return;
    const id=++run;
    const src='assets/entrada'+(innerHeight>innerWidth?'-mobile':'')+'-v4.mp4';
    film.poster=src.replace('.mp4','.webp');
    if(film.getAttribute('src')!==src)film.src=src;
    else film.currentTime=0;
    film.muted=true;
    film.defaultMuted=true;
    film.playsInline=true;
    resume.hidden=true;
    intro.classList.remove('leaving');
    intro.showModal();
    timeout=setTimeout(finish,12000);
    film.play().catch(error=>{
      if(id!==run)return;
      if(error.name==='NotAllowedError'){
        clearTimeout(timeout);
        resume.hidden=false;
      } else {
        finish();
      }
    });
  }
  film.onplaying=()=>clearTimeout(timeout);
  film.onwaiting=()=>{
    clearTimeout(timeout);
    if(intro.open)timeout=setTimeout(finish,4500);
  };
  film.onended=()=>{
    if(!intro.open||reduced.matches)return finish();
    intro.classList.add('leaving');
    clearTimeout(timeout);
    timeout=setTimeout(finish,320);
  };
  play.onclick=start;
  film.onerror=intro.querySelector('button').onclick=finish;
  intro.oncancel=finish;
  window.addEventListener('pagehide',finish);
  window.addEventListener('pageshow',e=>{
    if(e.persisted && shouldPlay()) start();
  });
  function shouldPlay(){
    return !location.hash || location.hash === '#inicio';
  }
  document.querySelector('.clouds')?.classList.add('clouds-active');
  if(shouldPlay()) start();

  const hero=document.querySelector('.visual');
  const stage=hero.querySelector('canvas');
  const photo=hero.querySelector('img');
  const spin=document.querySelector('#spin');
  const names=['Homer Simpsons','Marge Simpsons','Oreo','Brigadeiro'];
  const images=['pink','marge','oreo','brigadeiro'];
  let index=0, model, active=false, dragging=false, last, turn=0, visible=true;
  let timer, previous=0;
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
    model.pastry.rotation.set(-.74+.14*Math.sin(turn),turn,.32);
    model.draw();
  }
  // Time-based rotation remains steady on high-refresh displays.
  function tick(now){
    const elapsed=now-previous;
    if(elapsed>=15){
      turn+=Math.min(elapsed,50)*.00052;
      previous=now;
      paint();
    }
    timer=requestAnimationFrame(tick);
  }
  function animate(){
    cancelAnimationFrame(timer);
    if(!visible||!active||dragging||reduced.matches||intro.open||document.hidden)return;
    previous=performance.now();
    timer=requestAnimationFrame(tick);
  }
  reduced.addEventListener('change',animate);
  document.addEventListener('visibilitychange',animate);
  intro.addEventListener('close',()=>{
    // Resume the hero's ambient cloud drift as soon as the opening film closes.
    document.querySelector('.clouds')?.classList.add('clouds-active');
    animate();
  });
  film.addEventListener('play',animate);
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
        await load('cinema/model.js?v=3');
        const size=Math.min(1080,Math.ceil(hero.clientWidth*Math.min(devicePixelRatio*1.25,2)));
        model=bakery(stage,size,Math.round(size*5/6));
        model.camera.position.z=5.96;
        model.flavor(index);
      }catch{
        spin.textContent='Ver abertura';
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
    dragging=true;last=e.clientX;animate();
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
