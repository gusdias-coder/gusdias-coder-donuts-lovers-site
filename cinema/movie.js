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
  window.frame=t=>{
    const pull=smooth(t/1.45),launch=smooth((t-1.86)/1.12);
    camera.position.z=2.55+(portrait?8.7:4.24)*pull-(portrait?12.45:7.99)*launch;
    pastry.rotation.set((1-launch)*(-1.08+.52*pull+sin(t*3)*.22),(1-launch)*(.3+.85*(1-pull)),t*1.55+.45);
    pastry.position.set(.48*(1-pull),-.35*(1-pull),0);
    rods.count=Math.round(52+178*smooth((t-.14)/1.18));
    for(const [i,c] of clouds.entries()){
      c.position.set((i%2?1:-1)*(ratio*(portrait?4:4.1)+(i%3)*.7+sin(t+i)*.7),((i>>1)-1.5)*2.65,-5-(i%4));
    }
    seeds.forEach(([a,r,z,s],i)=>{
      const radius=(1.85+r)*(1-.69*launch);
      obj.position.set(radius*cos(a+t*.47),radius*sin(a+t*.47),z+t*.19);
      obj.rotation.set(s*t,a+t*2,r+t);
      obj.scale.setScalar((1.2+.4*sin(s+t))*(1-launch*.76));obj.updateMatrix();particles.setMatrixAt(i,obj.matrix)
    });
    particles.instanceMatrix.needsUpdate=true;
    title.visible=t>2.35;
    const k=Math.max(0,(t-2.35)*4);
    const scale=(portrait?1.16:2.75)*(1-Math.exp(-3*k)*cos(5*k));
    title.scale.set(scale,scale*860/1400,1);
    draw();return renderer.domElement.toDataURL('image/jpeg',.95).split(',')[1];
  };
}
