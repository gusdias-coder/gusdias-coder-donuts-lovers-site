// Procedural pastry. The camera looks down the Z axis.
function bakery(canvas, width, height) {
  const T=THREE, pi=Math.PI, tau=2*pi, {sin,cos,pow}=Math;
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true});
  renderer.setSize(width,height,false);
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(42,width/height,.02,90);
  camera.position.z=7;
  let seed=153;
  function rand(){seed=seed*16807%2147483647;return seed/2147483647}
  const pastry=new T.Group();
  scene.add(pastry,new T.HemisphereLight(0xfffafa,0xffcfbe,1.7));
  function light(x,y,z,intensity,color){
    const l=new T.DirectionalLight(color,intensity);
    l.position.set(x,y,z);scene.add(l)
  }
  light(-3,5,4,2.1,0xfff5e2);light(2,3,-3,3,0xffeeee);light(4,-2,3,.7,0xe2edff);
  function position(u,v,r){
    const radius=1.14+.025*sin(5*u)+.013*sin(8*u)+r*cos(v);
    return new T.Vector3(radius*cos(u),radius*sin(u),r*.87*sin(v)+.014*sin(7*u));
  }
  function surface(icing) {
    const geo=new T.BufferGeometry(),pts=[],faces=[],colors=[];
    const n=160,m=52;
    for(let i=0;i<=n;i++){
      const u=i*tau/n;
      const drip=.13+.1*sin(9*u)+.05*sin(17*u)-.54*pow((1+sin(13*u+sin(5*u)))/2,6);
      for(let j=0;j<=m;j++){
        const t=j/m;
        const v=icing?drip+(pi-drip+.06*sin(10*u))*t:tau*t;
        const thickness=.657+.018*sin(6*u+v)+.01*cos(12*u-3*v);
        const r=thickness+(icing?.068-.09*pow(2*t-1,18):0);
        pts.push(...position(u,v,r).toArray());
        const toast=new T.Color(0xb85213).lerp(new T.Color(0xffb947),.17+.53*pow(cos(v),8)+rand()*.13);
        colors.push(...toast.toArray());
        const a=i*(m+1)+j;
        if(i<n&&j<m)faces.push(a,a+m+1,a+1,a+1,a+m+1,a+m+2)
      }
    }
    geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));
    if(!icing)geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    geo.setIndex(faces);geo.computeVertexNormals();
    const mat=new T.MeshPhongMaterial(icing?{color:0xff4489,shininess:55,specular:0x997788,side:T.DoubleSide}:{vertexColors:true,shininess:6,specular:0x180900});
    pastry.add(new T.Mesh(geo,mat));return mat;
  }
  surface(false);
  const glaze=surface(true);
  const palette=[0xffee43,0xffffff,0x38dffa,0xff2961,0x7742fb,0x65eb73,0xff8907];
  const rods=new T.InstancedMesh(new T.CapsuleGeometry(.034,.127,3,8),new T.MeshPhongMaterial({shininess:40}),230);
  const obj=new T.Object3D(),spots=[];
  for(let i=0;i<rods.count;i++){
    let u,v,p,tries=0;
    do{
      u=tau*rand();v=.34+rand()*2.4;
      p=position(u,v,.753+.018*sin(6*u+v)+.01*cos(12*u-3*v))
    }while(tries++<40&&spots.some(s=>s.distanceToSquared(p)<.024));
    spots.push(p);
    obj.position.copy(p);
    obj.lookAt(p.clone().add(new T.Vector3(cos(u)*cos(v),sin(u)*cos(v),sin(v))));
    obj.rotateZ(rand()*pi);obj.scale.setScalar(.72+.44*rand());obj.updateMatrix();
    rods.setMatrixAt(i,obj.matrix)
  }
  pastry.add(rods);
  function flavor(index){
    glaze.color.set([0xff4489,0x059dea,0xfcedd9,0x5a2013][index]);
    for(let i=0;i<rods.count;i++) rods.setColorAt(i,new T.Color(index<2?palette[i%7]:index===2?0x2d1512:0x501707));
    rods.instanceColor.needsUpdate=true;
  }
  flavor(0);
  return {renderer,scene,camera,pastry,rods,palette,rand,flavor,draw:()=>renderer.render(scene,camera)};
}
