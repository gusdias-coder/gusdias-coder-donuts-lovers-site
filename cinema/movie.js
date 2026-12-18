async function film(w,h){
  await document.fonts.load('160px Titan');
  const T=THREE, pi=Math.PI, {sin,cos}=Math;
  const {scene,camera,renderer,pastry,rods,rand,palette,draw}=bakery(document.querySelector('canvas'),w,h);
  const ratio=w/h, portrait=w<h;
  renderer.setClearColor(0x72d1ff);
  function artwork(width,height,paint){
    const c=document.createElement('canvas');c.width=width;c.height=height;
    paint(c.getContext('2d'));
    const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
    return new T.SpriteMaterial({map,transparent:true,depthWrite:false});
  }
  const lettering=artwork(1400,860,ctx=>{
    ctx.translate(700,430);ctx.rotate(-.10);ctx.textAlign='center';ctx.lineJoin='round';
    ctx.font='310px Titan';ctx.lineWidth=30;ctx.strokeStyle='#211518';
    for(const dy of [21,0]){
      ['DONUTS','LOVERS'].forEach((t,i)=>{
        const y=-30+i*283+dy;
        ctx.fillStyle=dy?'#211518':i?'#ff76ae':'#ffde32';
        ctx.strokeText(t,0,y);ctx.fillText(t,0,y)
      })
    }
  });
  const title=new T.Sprite(lettering);
  title.position.z=-4;scene.add(title);
  const clouds=[];
  const cloud=artwork(512,210,ctx=>{
    ctx.fillStyle='white';
    for(const [x,y,r] of [[96,145,48],[167,112,65],[260,98,90],[354,127,61],[417,147,39]]){
      ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill()
    }
    ctx.beginPath();ctx.ellipse(254,174,215,25,0,0,7);ctx.fill()
  });
  for(let i=0;i<8;i++){
    const c=new T.Sprite(cloud);
    c.scale.set(3.6,1.48,1);scene.add(c);
    clouds.push(c);
  }
  const particles=new T.InstancedMesh(rods.geometry,rods.material,200);
  scene.add(particles);particles.frustumCulled=false;
  const obj=new T.Object3D();
  const seeds=Array.from({length:particles.count},(_,i)=>{
    particles.setColorAt(i,new T.Color(palette[i%7]));
    return [rand()*6.283,rand()*4,rand()*8-5,rand()*8]
  });
  const smooth=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};
  const sky=document.createElement('canvas');sky.width=16;sky.height=512;
  const ctx=sky.getContext('2d'), grad=ctx.createLinearGradient(0,0,0,512);
  grad.addColorStop(0,'#44adfa');grad.addColorStop(.6,'#7bd6ff');grad.addColorStop(1,'#d0f5ff');
  ctx.fillStyle=grad;ctx.fillRect(0,0,16,512);
  scene.background=new T.CanvasTexture(sky);scene.background.colorSpace=T.SRGBColorSpace;
  const mates=[0x019fe8,0x652311].map((color,i)=>{
    const group=pastry.clone();
    const ice=group.children[1];
    const original=ice.material;
    ice.material=original.clone();
    ice.material.onBeforeCompile=original.onBeforeCompile;
    ice.material.customProgramCacheKey=original.customProgramCacheKey;
    ice.material.color.set(color);
    if(i)for(let j=0;j<rods.count;j++)group.children[2].setColorAt(j,new T.Color(0x451404));
    scene.add(group);return group
  });
  const flare=artwork(128,128,ctx=>{
    ctx.fillStyle='white';ctx.beginPath();ctx.moveTo(64,1);
    ctx.quadraticCurveTo(67,61,127,64);ctx.quadraticCurveTo(67,67,64,127);
    ctx.quadraticCurveTo(61,67,1,64);ctx.quadraticCurveTo(61,61,64,1);ctx.fill();
  });
  const sparks=Array.from({length:24},(_,i)=>{
    const s=new T.Sprite(flare);scene.add(s);
    return {s,a:i*2.4,r:.77+.21*rand(),speed:rand()*2+3};
  });
  title.renderOrder=4;title.material.depthTest=false;
  window.frame=t=>{
    const pull=smooth(t/2.1),launch=smooth((t-3.25)/1.45);
    const distance=portrait?11.0:6.7;
    camera.position.z=2.65+(distance-2.65)*pull-(distance+1.2)*launch;
    pastry.rotation.set((1-launch)*(-.32-.54*pull+.18*sin(t*2.5)),(1-launch)*(.63-.91*pull),t*.98+.55);
    pastry.position.set((1-pull)*.85,-.55*(1-pull)+.09*sin(3*t)*(1-launch),0);
    for(const [i,group] of mates.entries()){
      const side=i?1:-1;
      const arrival=smooth((t-.6-i*.16)/1.3),exit=smooth((t-2.84+i*.15)/1);
      const lateral=(portrait?.75:3.25)+5*(1-arrival+exit);
      const vertical=(portrait?3.36:1.1)+.37*sin(t*2+i);
      group.position.set(side*lateral,side*vertical,-1.8+.4*sin(t*3+i));
      group.rotation.set(.9*cos(t*1.8+i),side*.6,t*side*1.86);
      group.scale.setScalar(.7);group.visible=arrival>0&&exit<1;
    }
    for(const [i,c] of clouds.entries()){
      c.position.set((i%2?1:-1)*(ratio*(portrait?4.6:3.94)+(i%3)*.7+sin(t*.9+i)*.7),((i>>1)-1.5)*2.9,-5-(i%4));
    }
    seeds.forEach(([a,r,z,s],i)=>{
      const radius=(2.0+r)*(1-.69*launch);
      obj.position.set(radius*cos(a+t*.5),radius*sin(a+t*.5),z+t*.15);
      obj.rotation.set(s*t,a+t*2,r+t);
      obj.scale.setScalar((1.05+.34*sin(s+t))*(1-launch*.76));obj.updateMatrix();particles.setMatrixAt(i,obj.matrix)
    });
    particles.instanceMatrix.needsUpdate=true;
    const reveal=smooth((t-4.18)/.62);
    const scale=(portrait?1.22:2.8)*reveal*(1+.055*sin((t-4.57)*8)*Math.exp(-3*Math.max(0,t-4.7)));
    title.scale.set(scale,scale*860/1400,1);
    title.material.rotation=.04*sin(t*3);
    title.visible=reveal>0;
    for(const {s,a,r,speed} of sparks){
      const pulse=powPulse(t*speed+a);
      s.position.set(r*cos(a+.14*t)*ratio*3.5,r*sin(a+.14*t)*3.5,-3.4);
      s.scale.setScalar(.38*pulse*(1-.6*launch));s.material.rotation=t*.6;
      s.position.multiplyScalar(1-.72*launch);s.position.z=-3.4;
    }
    draw();return renderer.domElement.toDataURL('image/jpeg',.97).split(',')[1];
  };
  function powPulse(x){return Math.pow((1+cos(x))*.5,6)}
}
