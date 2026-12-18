// Parametric pastry with baked contact shadows and a procedural sugar crust.
function bakery(canvas,width,height) {
  const T=THREE, pi=Math.PI, tau=2*pi, {sin,cos,pow}=Math;
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true});
  renderer.setSize(width,height,false);
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(42,width/height,.02,90);
  camera.position.z=7;
  let seed=153;
  function rand(){seed=seed*16807%2147483647;return seed/2147483647}
  const pastry=new T.Group();
  scene.add(pastry,new T.HemisphereLight(0xfffafa,0xffb48f,1.22));
  function light(x,y,z,intensity,color){
    const l=new T.DirectionalLight(color,intensity);
    l.position.set(x,y,z);scene.add(l)
  }
  light(-3,5,4,2.3,0xfff6ee);light(2,3,-3,3,0xffeeee);light(4,-2,3,.6,0xe2edff);
  function position(u,v,r){
    const radius=1.14+.018*sin(5*u)+.015*sin(8*u)+r*cos(v);
    return new T.Vector3(radius*cos(u),radius*sin(u),r*.91*sin(v)+.019*sin(7*u));
  }
  const thickness=(u,v)=>.663+.012*sin(6*u+v)+.008*cos(12*u-3*v)+.003*sin(23*u+6*v);
  const edge=u=>.38+.057*sin(9*u)+.05*sin(17*u)-(.52+.25*sin(5*u))*pow((1+sin(14*u+sin(5*u)))/2,7);
  function texture(w,h){
    const c=document.createElement('canvas');c.width=w;c.height=h;
    const ctx=c.getContext('2d');
    ctx.fillStyle='white';ctx.fillRect(0,0,w,h);
    return ctx;
  }
  const ao=texture(2048,640);
  const contact=new T.CanvasTexture(ao.canvas);
  contact.flipY=false;contact.wrapS=T.RepeatWrapping;
  const crust=texture(512,512);
  const noise=crust.createImageData(512,512);
  for(let i=0;i<noise.data.length;i+=4){
    const value=rand()*255;
    noise.data.set([value,value,value,255],i);
  }
  crust.putImageData(noise,0,0);
  for(let i=0;i<5200;i++){
    crust.fillStyle='rgba(30,30,30,.65)';
    crust.beginPath();crust.arc(rand()*512,rand()*512,rand()*2.3,0,tau);crust.fill();
  }
  const grain=new T.CanvasTexture(crust.canvas);
  grain.wrapS=grain.wrapT=T.RepeatWrapping;
  function surface(icing) {
    const geo=new T.BufferGeometry(),pts=[],faces=[],uv=[],colors=[];
    const n=240,m=60;
    for(let i=0;i<=n;i++){
      const u=i*tau/n,drip=edge(u);
      for(let j=0;j<=m;j++){
        const t=j/m;
        const v=icing?drip+(pi-drip+.09*sin(10*u))*t:tau*t;
        const r=thickness(u,v)+(icing?.069-.09*pow(2*t-1,24):0);
        pts.push(...position(u,v,r).toArray());
        uv.push(i/n,t);
        const rim=.67+.33*cos(v);
        const bake=new T.Color(0x9e3809).lerp(new T.Color(0xffaa43),.13+.51*pow(cos(v),10)+rand()*.16);
        bake.multiplyScalar((1-.53*Math.exp(-50*(v-drip)**2))*rim);
        colors.push(...bake.toArray());
        const a=i*(m+1)+j;
        if(i<n&&j<m)faces.push(a,a+m+1,a+1,a+1,a+m+1,a+m+2)
      }
    }
    geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    if(!icing)geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    geo.setIndex(faces);geo.computeVertexNormals();
    const mat=new T.MeshPhongMaterial(icing?{color:0xff4489,map:contact,shininess:95,specular:0x585858,side:T.DoubleSide}:{vertexColors:true,shininess:13,specular:0x3b261d,bumpMap:grain,bumpScale:.0023});
    mat.onBeforeCompile=shader=>{
      shader.uniforms.grain={value:grain};
      shader.fragmentShader='uniform sampler2D grain;\n'+shader.fragmentShader.replace('#include <color_fragment>',icing?
      `#include <color_fragment>
      diffuseColor.rgb *= 1.0-.43*smoothstep(.61,1.,vMapUv.y);`:
      `#include <color_fragment>
      float crumb=texture2D(grain,vBumpMapUv*vec2(3.,2.)).r;
      float toast=texture2D(grain,vBumpMapUv*vec2(.31,.18)).r;
      diffuseColor.rgb *= .51+.95*crumb+.24*toast;`);
      if(icing) shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
        vec3 R=reflect(-normalize(vViewPosition),normal);
        float strip=smoothstep(.93,.992,dot(R,normalize(vec3(-.6,.65,.53))));
        float rim=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
        outgoingLight+=vec3(1.,.93,.85)*(.32*strip+.16*rim+.19*pow(max(R.y,0.),18.))*texture2D(map,vMapUv).r;
        #include <opaque_fragment>`);
    };
    mat.customProgramCacheKey=()=>icing?'icing':'dough';
    pastry.add(new T.Mesh(geo,mat));return mat;
  }
  surface(false);
  const glaze=surface(true);
  const palette=[0xffec37,0xfffcf3,0x00cafa,0xff1350,0x395bff,0x61de4a,0xff8b08];
  const count=285, obj=new T.Object3D(),spots=[];
  const candy=new T.MeshPhongMaterial({shininess:70,specular:0x777777});
  const rods=new T.InstancedMesh(new T.CapsuleGeometry(.031,.12,3,9),candy,count);
  const crumbs=new T.InstancedMesh(new T.DodecahedronGeometry(.092),new T.MeshPhongMaterial({flatShading:true,shininess:4,specular:0x110804}),count);
  for(let i=0;i<count;i++){
    let u,v,p,tries=0;
    do{
      u=tau*rand();v=.53+rand()*2.16;
      p=position(u,v,thickness(u,v)+.095)
    }while(tries++<60&&spots.some(s=>s.distanceToSquared(p)<.022));
    spots.push(p);
    const size=.75+.45*rand(), angle=rand()*pi;
    obj.position.copy(p);
    obj.lookAt(p.clone().add(new T.Vector3(cos(u)*cos(v),sin(u)*cos(v),sin(v)/.91)));
    obj.rotateZ(angle);obj.scale.set(size,.7+.46*rand(),size);obj.updateMatrix();
    rods.setMatrixAt(i,obj.matrix);
    const chunk=.3+rand()**2*1.1;
    obj.scale.set(chunk,chunk*1.33,chunk*.83);obj.rotateX(rand());obj.updateMatrix();
    crumbs.setMatrixAt(i,obj.matrix);
    crumbs.setColorAt(i,new T.Color(0x28130c).multiplyScalar(.42+1.5*rand()));
    const x=u/tau*2048, y=(v-edge(u))/(pi-edge(u)+.09*sin(10*u))*640;
    for(const shift of [-2048,0,2048]){
      if(x+shift < -60 || x+shift>2108)continue;
      ao.save();ao.translate(x+shift,y);ao.scale(1/(1.14+.72*cos(v)),1);ao.rotate(angle+u);
      ao.scale(18*size,36*size);
      const shadow=ao.createRadialGradient(0,0,0,0,0,1);
      shadow.addColorStop(0,'rgba(30,0,0,.72)');shadow.addColorStop(1,'rgba(30,0,0,0)');
      ao.fillStyle=shadow;ao.fillRect(-1,-1,2,2);ao.restore();
    }
  }
  pastry.add(rods,crumbs);
  function flavor(index){
    glaze.color.set([0xff347e,0x009ee9,0xfff4df,0x61230e][index]);
    crumbs.visible=index===2;rods.visible=!crumbs.visible;
    for(let i=0;i<count;i++) rods.setColorAt(i,new T.Color(index===3?0x420f05:palette[i%7]));
    rods.instanceColor.needsUpdate=true;
  }
  flavor(0);
  return {renderer,scene,camera,pastry,rods,palette,rand,flavor,draw:()=>renderer.render(scene,camera)};
}
