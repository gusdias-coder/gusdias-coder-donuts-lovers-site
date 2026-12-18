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
  const photo=hero.querySelector('img');
  const names=['Homer Simpsons','Marge Simpsons','Oreo','Brigadeiro'];
  const images=['pink','marge','oreo','brigadeiro'];
  let index=0;
  const choose=next=>{
    if (next !== index) playUiSound('flavor');
    index=next;
    photo.src='assets/'+images[index]+'.webp';
    photo.alt='Mini donut '+names[index];
    hero.querySelector('.note span').textContent=names[index];
    document.querySelectorAll('.swatch').forEach((b,i)=>b.setAttribute('aria-pressed',i===index));
    if(!reduced.matches)photo.animate([{opacity:.2,transform:'translateY(-12%) rotate(-18deg)'},{opacity:1,transform:'rotate(5deg)'}],{duration:480,easing:'ease-out'});
  };
  const controls=document.querySelector('#flavors');
  images.forEach((src,i)=>{
    const button=document.createElement('button');
    button.className='swatch';
    button.innerHTML='<img src="assets/'+src+'.webp" alt="'+names[i]+'">';
    button.setAttribute('aria-pressed',i===0);
    button.onclick=()=>choose(i);
    controls.append(button);
  });
})();
