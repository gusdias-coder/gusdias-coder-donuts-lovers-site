// Render an exact time sample, independent of the browser refresh rate.
async function film(width, height) {
  await document.fonts.load('160px Titan');
  const canvas = document.querySelector('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', {alpha:false});
  const portrait = height > width;
  const unit = Math.min(width,height);
  const images = await Promise.all(['marge','pink'].map(async name => {
    const img = new Image();
    img.src = '../assets/' + name + '.webp';
    await img.decode();
    return img;
  }));
  const sky = ctx.createLinearGradient(0,0,0,height);
  sky.addColorStop(0,'#46b8ff');
  sky.addColorStop(.7,'#8cdeff');
  sky.addColorStop(1,'#c9f3ff');
  const ease = x => {
    x = Math.min(1,Math.max(0,x));
    return x*x*(3-2*x);
  };
  function cloud(x,y,size,opacity=1) {
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(size/300,size/300);
    ctx.globalAlpha=opacity;
    ctx.fillStyle='white';
    ctx.beginPath();
    ctx.moveTo(-150,26);
    ctx.bezierCurveTo(-154,9,-136,-1,-111,0);
    ctx.bezierCurveTo(-109,-23,-88,-39,-61,-33);
    ctx.bezierCurveTo(-49,-112,53,-103,64,-33);
    ctx.bezierCurveTo(94,-42,117,-13,115,5);
    ctx.bezierCurveTo(140,4,155,18,150,28);
    ctx.bezierCurveTo(120,46,-128,47,-150,26);
    ctx.fill();
    ctx.restore();
  }
  function donut(img,x,y,size,angle) {
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(angle);
    const h = size * img.height / img.width;
    ctx.drawImage(img,-size/2,-h/2,size,h);
    ctx.restore();
  }
  function title(t) {
    const reveal=ease((t-2.89)/.73);
    if(!reveal)return;
    const scale = unit*(portrait ? .66 : .84)*reveal*(1+.045*Math.sin((t-3.4)*7)*Math.exp(-3*Math.max(0,t-3.4)));
    ctx.save();
    ctx.translate(width/2,height/2);
    ctx.rotate(-.105);
    ctx.font='270px Titan';
    ctx.scale(scale/ctx.measureText('DONUTS').width,scale/ctx.measureText('DONUTS').width);
    ctx.lineJoin='round';
    ctx.lineWidth=27;
    ctx.textAlign='center';
    ctx.strokeStyle='#211718';
    for(const offset of [20,0]){
      ['DONUTS','LOVERS'].forEach((word,i)=>{
        const y=offset-25+i*246;
        ctx.fillStyle=offset?'#211718':i?'#ff78ae':'#ffdb32';
        ctx.strokeText(word,0,y);
        ctx.fillText(word,0,y);
      });
    }
    ctx.restore();
  }
  window.frame = t => {
    ctx.fillStyle=sky;
    ctx.fillRect(0,0,width,height);
    for(let i=0;i<9;i++){
      const x=((i*.387+t*(.016+.005*(i%3)))%1.4-.2)*width;
      cloud(x,[.13,.77,.29,.92,.2,.67,.04,.84,.4][i]*height,unit*(.25+.12*(i%3)),.75);
    }
    const colors=['#ff438b','#ffda24','#ffffff','#7953d1'];
    for(let i=0;i<46;i++){
      const a=i*2.4+t*.29;
      const r=unit*(.24+(i%13)/16+.3*ease((t-2.3)/1.4));
      ctx.save();
      ctx.translate(width/2+r*Math.cos(a),height/2+r*Math.sin(a));
      ctx.rotate(a+t*(1+i%3));
      ctx.fillStyle=colors[i%4];
      ctx.beginPath();
      ctx.roundRect(-unit*.018,-unit*.006,unit*.036,unit*.012,unit*.006);
      ctx.fill();
      ctx.restore();
    }
    for(const [i,img] of images.entries()){
      const side=i?1:-1;
      const enter=ease((t-.15-i*.24)/1.28);
      const exit=ease((t-2.03-i*.16)/1.22);
      const x=width/2+side*((portrait ? .114 : .285)*unit+width*(1-enter+exit));
      const y=height/2+side*unit*((portrait ? .27 : .105)+.04*Math.sin(t*3)-exit*.68);
      donut(img,x,y,unit*(i ? .76 : .58)*(.78+.22*enter+.32*exit),side*(t-1.7)*.4+i*.34);
    }
    title(t);
    const sweep=ease((t-2.24)/1.32);
    cloud(width*(3.5*sweep-1.25),height*.64,Math.max(width*2,height*1.4));
    const opening=ease(t/.94);
    cloud(width*(.22-opening*1.45),height*.54,width*1.65);
    cloud(width*(.8+opening*1.33),height*.82,width*1.7);
    cloud(width*(.03+t*.036),height*.98,unit*.88);
    cloud(width*(1-t*.023),height*.96,unit*.71);
    return canvas.toDataURL('image/jpeg',.96).split(',')[1];
  };
}
