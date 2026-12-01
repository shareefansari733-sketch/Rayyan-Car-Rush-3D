// Compressed game metres, not surveyed road distances. Free drive remains available after arrival.
export const CITY_LENGTH = 1500;
export const CITIES = [
  { name:'Bijnor', next:'Mirapur', road:14, surface:'#756e5b', ground:'#688345', sky:'#c5dac4', fog:'#c7d8ae', light:'#fff1cb', tree:'#456b31', style:'village', weather:'Golden morning · sugarcane country', density:.22, truck:.14 },
  { name:'Mirapur', next:'Bahsuma', road:15, surface:'#877e70', ground:'#a49263', sky:'#e2d5b8', fog:'#ddd0af', light:'#ffe5b4', tree:'#65723a', style:'market', weather:'Warm sunshine · market streets', density:.36, truck:.18 },
  { name:'Bahsuma', next:'Mawana', road:15.5, surface:'#7d7868', ground:'#859154', sky:'#d9dec1', fog:'#d1d5b3', light:'#fff1cf', tree:'#53743d', style:'market', weather:'Rural bazaar · mango groves', density:.3, truck:.2 },
  { name:'Mawana', next:'Meerut', road:16, surface:'#64675c', ground:'#7d914b', sky:'#c4d9e2', fog:'#c4d1be', light:'#fff6db', tree:'#416b3c', style:'farm', weather:'Fresh breeze · open farmland', density:.3, truck:.42 },
  { name:'Meerut', next:'Modinagar', road:18, surface:'#50555a', ground:'#898879', sky:'#b7c2cd', fog:'#b5bcc2', light:'#f4e6d2', tree:'#4d6250', style:'urban', weather:'Overcast · city traffic', density:.65, truck:.24 },
  { name:'Modinagar', next:'Muradnagar', road:19, surface:'#5c5854', ground:'#968974', sky:'#c5b39f', fog:'#bcae9c', light:'#ffd5a2', tree:'#696b41', style:'industrial', weather:'Amber haze · industrial corridor', density:.72, truck:.58 },
  { name:'Muradnagar', next:'Ghaziabad', road:20, surface:'#646c70', ground:'#6b947e', sky:'#c2d9dd', fog:'#bfd3cf', light:'#eaf5e7', tree:'#3c7161', style:'canal', weather:'Upper Ganga Canal · bridge crossing', density:.6, truck:.32 },
  { name:'Ghaziabad', next:'Delhi', road:22, surface:'#424e59', ground:'#7d9185', sky:'#aebfd2', fog:'#acbccb', light:'#e0ecff', tree:'#376b61', style:'metro', weather:'Cool mist · metro expressway', density:.82, truck:.2 },
  { name:'Delhi', next:null, road:24, surface:'#3e454e', ground:'#928a76', sky:'#e7b594', fog:'#d1b49d', light:'#ffd0a1', tree:'#486650', style:'capital', weather:'Sunset glow · capital skyline', density:.94, truck:.28 }
];
export const DELHI_DISTANCE = (CITIES.length-1)*CITY_LENGTH;
export function journeyAt(distance) {
  const travelled=Math.max(0,distance);
  return {travelled, remaining:Math.max(0,DELHI_DISTANCE-travelled), arrived:travelled>=DELHI_DISTANCE};
}
export function cityAt(distance) { return CITIES[Math.min(CITIES.length-1, Math.max(0, Math.floor(distance / CITY_LENGTH)))]; }
export function cityIndex(distance) { return CITIES.indexOf(cityAt(distance)); }
export function cityBlend(distance) {
  const i=cityIndex(distance), t=Math.min(1,Math.max(0,(distance-i*CITY_LENGTH)/220));
  return {from:CITIES[Math.max(0,i-1)],to:CITIES[i],mix:t*t*(3-2*t)};
}

export function roadWidth(distance) {
  const {from,to,mix}=cityBlend(distance);
  return from.road+(to.road-from.road)*mix;
}

export function createCityWorld(T, scene, renderer, route) {
  const {Group,Mesh,Box,Plane,Cylinder,Cone,Sphere,Material,Basic,Color,Fog,Texture,Hemisphere,Sun,Instances,Matrix,Vector,Quaternion}=T;
  const root=new Group(); scene.add(root);
  const box=new Box(1,1,1), cylinder=new Cylinder(1,1,1,7), cone=new Cone(1,1,7), sphere=new Sphere(1,7,5);
  const materials=new Map(), signs=new Map();
  function mat(color,basic=false){const key=color+basic;if(!materials.has(key))materials.set(key,new (basic?Basic:Material)({color,roughness:.92}));return materials.get(key);}
  function mesh(parent,geometry,color,x,y,z,sx,sy,sz){const m=new Mesh(geometry,mat(color));m.position.set(x,y,z);m.scale.set(sx,sy,sz);parent.add(m);return m;}
  const block=(p,c,x,y,z,w,h,d)=>mesh(p,box,c,x,y,z,w,h,d);
  function label(p,text,x,y,z,width=7,color='#245f49'){
    const key=text+color;
    if(!signs.has(key)){
      const canvas=document.createElement('canvas');canvas.width=512;canvas.height=128;
      const ctx=canvas.getContext('2d');ctx.fillStyle=color;ctx.fillRect(0,0,512,128);ctx.strokeStyle='#f5ecd1';ctx.lineWidth=5;ctx.strokeRect(7,7,498,114);
      ctx.fillStyle='#fff8df';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 35px sans-serif';ctx.fillText(text,256,66,475);
      const texture=new Texture(canvas);texture.colorSpace=T.colorSpace;signs.set(key,new Basic({map:texture}));
    }
    const m=new Mesh(box,signs.get(key));m.position.set(x,y,z);m.scale.set(width,width/4,.15);p.add(m);
  }
  const hemi=new Hemisphere('#fff1cf','#687657',2);scene.add(hemi);
  const sun=new Sun('#fff1cf',2.3);sun.position.set(-30,60,20);scene.add(sun,sun.target);
  scene.background=new Color(CITIES[0].sky);scene.fog=new Fog(CITIES[0].fog,65,340);
  const ground=block(scene,CITIES[0].ground,0,-.18,0,1000,.2,1000);ground.material=new Material({color:CITIES[0].ground,roughness:1});
  const sky=new Group();scene.add(sky);
  // Low-poly cloud banks provide depth without textures or network dependencies.
  for(let i=0;i<13;i++)mesh(sky,sphere,'#e5e3d9',(i%2?1:-1)*(70+i*11),65+i%3*8,-220-i%5*32,20+i%3*7,3,8);
  const sunDisc=mesh(sky,sphere,'#ffe4b5',-100,45,-310,16,16,5);
  function tree(p,x,z,c,palm=false){
    mesh(p,cylinder,'#75644b',x,2,z,.23,4,.23);
    mesh(p,palm?cone:sphere,c.tree,x,palm?5:4.5,z,palm?2:1.8,palm?4:2.3,palm?2:1.8);
  }
  function building(p,x,z,w,h,c,kind,seed){
    const face=x>0?-1:1;
    block(p,c,x,h/2,z,w,h,8);
    block(p,'#d9c8a6',x,h+.18,z,w+.5,.36,8.4);
    const glass=kind==='metro'?'#658b9c':'#394d53';
    // Window strips on the road-facing walls.
    for(let floor=2;floor<h;floor+=3)block(p,glass,x+face*(w/2+.02),floor,z,.08,1.2,5.8);
    if(kind==='village'||kind==='farm'){
      mesh(p,cone,'#9b6243',x,h+1.1,z,w*.8,2.2,5).rotation.y=Math.PI/4;
      block(p,'#554638',x+face*(w/2+.04),1,z,.1,2,1.1);
    }else if(kind==='market'||kind==='industrial'){
      const names=kind==='market'?['LOCAL BAZAAR','CHAI & NASHTA','KIRANA STORE','CYCLE REPAIR']:['MODINAGAR TEXTILES','AUTO PARTS','STEEL WORKS','WORKERS CHAI'];
      block(p,seed%2?'#b96c45':'#718d74',x+face*(w/2+1),2.8,z,2,.18,8.5);
      label(p,names[seed%4],x,3.5,z+4.12,w,'#815134');
    }
  }
  function crops(p,x,z,seed){
    block(p,seed%2?'#7b9b43':'#a39d4f',x,.02,z,26,.06,30);
    const stalks=new Instances(box,mat('#557d36'),108);const matrix=new Matrix(),q=new Quaternion();
    for(let i=0;i<108;i++){
      const tuft=Math.floor(i/3),height=2.3+(i%4)*.25;
      matrix.compose(new Vector(x-11+(tuft%6)*4+(i%3)*.35,height/2,z-12+Math.floor(tuft/6)*5+(i%2)*.3),q,new Vector(.16,height,.2));stalks.setMatrixAt(i,matrix);
    }p.add(stalks);
  }
  function tractor(p,x,z){
    block(p,'#568b42',x,1,z,1.7,1,3);block(p,'#d5c69c',x,2,z+.5,2,.18,1.8);
    for(const side of [-1,1])for(const rear of [-1,1]){
      const wheel=mesh(p,cylinder,'#303532',x+side, rear>0?.65:.4,z+rear,.6,rear>0?.65:.42,.6);wheel.rotation.z=Math.PI/2;
    }
  }
  function lamp(p,x,z,c){
    const urban=['urban','metro','capital'].includes(c.style),h=urban?10:6;
    mesh(p,cylinder,c.style==='industrial'?'#746954':'#69747a',x,h/2,z,.1,h,.1);
    block(p,'#69747a',x-Math.sign(x)*.8,h,z,1.8,.15,.15);
    block(p,'#fbe7b0',x-Math.sign(x)*1.6,h-.12,z,.7,.12,.4);
    if(c.style==='market')block(p,'#b99b66',x,h-1,z,1.4,.6,.12);
    if(c.style==='farm')block(p,'#4b6071',x,h+.12,z,1.5,.1,1);
    if(c.style==='urban')block(p,'#7a8890',x,h-.5,z,.25,1.7,.5);
    if(c.style==='industrial')mesh(p,sphere,'#dda85e',x,h-.35,z,.35,.45,.35);
    if(c.style==='metro'){block(p,'#8fadb5',x,h+.5,z,.12,1,.12);block(p,'#627780',x,h,z,3,.12,.12);}
    if(c.style==='capital'){mesh(p,sphere,'#f1dab0',x,h+.4,z,.5,.5,.5);block(p,'#b38b56',x,h/2,z,.28,.2,.28);}
  }
  function flyover(p,z,c,metro=false){
    const x=metro?c.road/2+8:0, width=metro?5:36;
    block(p,'#9b9d96',x,9,z,width,.8,metro?34:7);
    for(const sign of [-1,1]){
      block(p,'#858e89',metro?x:sign*(c.road/2+3),4.5,z,1.2,9,1.8);
      block(p,'#c4c3b6',x,10,z+sign*(metro?16:3.3),width,.9,.25);
    }
    if(metro){
      block(p,'#d7e0dc',x,10.5,z,3,2.2,22);block(p,'#467889',x,10.7,z+11.05,2.6,1,.12);
      block(p,'#bb4c42',x,9.7,z,3.1,.25,22.1);
    }
  }
  const slots=[];const length=32;
  function generate(slot,index){
    // Remove only geometries owned by road slices; common scenery resources stay pooled.
    for(const g of slot.userData.owned||[])g.dispose();
    slot.traverse(object=>{if(object.isInstancedMesh)object.dispose();});slot.clear();slot.userData.owned=[];slot.userData.index=index;
    const z=-index*length, distance=-z, c=cityAt(distance), seed=Math.abs(index), blended=cityBlend(distance);
    const width=blended.from.road+(blended.to.road-blended.from.road)*blended.mix;
    slot.position.set(route.roadCenter(z),0,z);slot.rotation.y=route.roadHeading(z);
    // Subdivided surfaces follow the same world-space curve as vehicles.
    const road=new Mesh(new Plane(width,length+.08,1,8),mat(c.surface));road.rotation.x=-Math.PI/2;road.position.y=.01;slot.add(road);
    const pos=road.geometry.attributes.position;
    for(let i=0;i<pos.count;i++){
      const localZ=-pos.getY(i),worldZ=z+localZ;
      const h=route.roadHeading(z),b=cityBlend(Math.max(0,-worldZ));
      const localWidth=b.from.road+(b.to.road-b.from.road)*b.mix;
      const dx=pos.getX(i)/width*localWidth+route.roadCenter(worldZ)-route.roadCenter(z);
      pos.setX(i,Math.cos(h)*dx-Math.sin(h)*localZ);
      pos.setY(i,-(Math.sin(h)*dx+Math.cos(h)*localZ));
    }pos.needsUpdate=true;road.geometry.computeVertexNormals();slot.userData.owned.push(road.geometry);
    // Four original traffic lanes plus city-specific shoulders / service lanes.
    for(const side of [-1,1]){
      block(slot,'#ded9bd',side*(width/2-.05),.035,0,.13,.025,length);
      if(c.road>17){
        block(slot,seed%2?'#c6c7bc':'#5c635e',side*(width/2+.3),.22,0,.55,.45,length);
        block(slot,'#a6a497',side*(width/2+1.6),.08,0,2,.18,length);
      }else block(slot,'#b6a57b',side*(width/2+.5),-.015,0,1,.06,length);
    }
    for(const x of [-width/4,0,width/4])for(let dz=-12;dz<=12;dz+=8)block(slot,c.style==='village'?'#d4c99c':'#ece9d6',x,.045,dz,.11,.02,c.style==='village'?2:4);
    if(c.style==='village'&&seed%3===0)for(let j=0;j<3;j++)block(slot,'#655f50',j*2-2,.04,j*5-6,1.2,.02,2);
    for(const side of [-1,1]){
      const x=side*(width/2+(c.style==='metro'?18:9));
      if(c.style==='village'||c.style==='farm'){
        crops(slot,side*(width/2+24),0,seed);
        if(seed%3===0)building(slot,x,0,5,3.5,'#bda37b',c.style,seed);
        if(c.style==='farm'&&seed%3===1)tractor(slot,x,-3);
        if(c.style==='farm'&&seed%7===0){
          block(slot,'#dfd6bb',x,4,0,11,.5,9);for(const dz of [-3,3]){block(slot,'#bb5343',x,2,dz,.3,4,.3);block(slot,'#eee5d1',x,1,dz+1,1,2,.8);}
          label(slot,c.name.toUpperCase()+' FUEL',x,4.7,4.6,10);
        }
      }else{
        const h=c.style==='market'?4+seed%3:c.style==='industrial'?6+seed%4:12+seed%7*4;
        const palette=c.style==='metro'?['#a4bac5','#7f9ba9','#b9c4c4']:c.style==='capital'?['#c3aa92','#959895','#af997f']:['#c3ac85','#b48c72','#a49b88'];
        building(slot,x,0,c.style==='market'?7:9,h,palette[seed%3],c.style,seed);
        if(c.style==='industrial'){
          mesh(slot,cylinder,'#8e6c58',x+side*5,8,-5,1,16,1);
          for(let j=0;j<3;j++)mesh(slot,sphere,'#9f9c90',x+side*(5+j),17+j*2,-5,1.8+j,1.2+j*.5,2);
          block(slot,'#aeb2a7',x+side*7,4,6,7,8,10);
        }
        if(c.style==='capital'||c.style==='metro')building(slot,side*(width/2+37),-7,13,25+seed%5*7,'#8d9c9f',c.style,seed);
        // Parked local traffic stays beyond the collision corridor.
        block(slot,c.style==='market'?'#b99b48':seed%2?'#f1e9d4':'#708d9a',side*(width/2+2.5),.7,-8,1.8,1.3,3.7);
        block(slot,'#3f575f',side*(width/2+2.5),1.45,-8,1.5,.5,1.8);
      }
      if(seed%(c.style==='village'?4:2)===0)tree(slot,side*(width/2+4),10,c,c.style==='capital');
      if(seed%(c.style==='village'?5:c.style==='farm'?3:1)===0)lamp(slot,side*(width/2+.7),-12,c);
    }
    if(c.style==='metro')flyover(slot,0,c,true);
    if(['urban','capital'].includes(c.style)&&seed%6===0)flyover(slot,-8,c);
    if(seed%5===0){
      const target=c.next||'Central Delhi';
      label(slot,`${c.name.toUpperCase()}  |  ${target}  >`,0,7,-10,12);
      for(const side of [-1,1])block(slot,'#828f85',side*(width/2+1),3.5,-10,.2,7,.2);
    }
    // Rivers and canals run beneath the drivable surface; rails stay beyond the shoulder.
    if((c.style==='village'&&seed>=18&&seed<=25)||c.style==='canal'&&seed%14<6){
      block(slot,'#548d9b',0,-.08,0,150,.04,length);
      for(const side of [-1,1]){
        block(slot,'#ccc6ad',side*(width/2+.4),.65,0,.3,1.3,length);
        for(const dz of [-12,-4,4,12])block(slot,'#e8dfc4',side*(width/2+.4),1.4,dz,.4,.4,.6);
      }
      if(seed%3===0)label(slot,c.style==='canal'?'UPPER GANGA CANAL':'GANGA BARRAGE',0,7,-8,13);
    }
    const delhiSlice=Math.ceil(DELHI_DISTANCE/length);
    if(index===delhiSlice){
      for(const side of [-1,1]){
        block(slot,'#b88865',side*(width/2+2),5,0,3,10,4);
        block(slot,'#e5c69a',side*(width/2+2),10,0,4,1,5);
        mesh(slot,sphere,'#c29c70',side*(width/2+2),11,0,1.5,1.3,1.5);
        for(let j=0;j<3;j++)block(slot,['#c68b50','#eee7d4','#5a8053'][j],side*(width/2+2),8-j*.4,2.05,2,.35,.1);
      }
      block(slot,'#b88865',0,9,0,width+5,2,3);
      label(slot,'WELCOME TO DELHI',0,9,1.6,width,'#375c49');
      label(slot,'BIJNOR TO DELHI • JOURNEY COMPLETE',0,7.5,1.6,14,'#775c40');
    }
    // Batch repeated scenery parts to keep mobile draw calls bounded.
    const batches=new Map();
    for(const object of [...slot.children]){
      if(!object.isMesh||object.isInstancedMesh||object===road)continue;
      const key=object.geometry.uuid+object.material.uuid;
      if(!batches.has(key))batches.set(key,[]);batches.get(key).push(object);
    }
    for(const objects of batches.values()){
      if(objects.length<2)continue;
      const batch=new Instances(objects[0].geometry,objects[0].material,objects.length);
      objects.forEach((object,i)=>{object.updateMatrix();batch.setMatrixAt(i,object.matrix);slot.remove(object);});slot.add(batch);
    }
  }
  for(let i=0;i<19;i++){const g=new Group();root.add(g);slots.push(g);generate(g,i-1);}
  let lastCity=-1;
  const hud=document.getElementById('city-name'),next=document.getElementById('city-next'),weather=document.getElementById('city-weather'),progress=document.getElementById('city-progress');
  function update(x,z,cameraZ){
    const distance=Math.max(0,-z),index=cityIndex(distance),c=CITIES[index],blend=cityBlend(distance);
    scene.background.set(blend.from.sky).lerp(new Color(blend.to.sky),blend.mix);
    ground.position.z=z-250;ground.material.color.set(blend.from.ground).lerp(new Color(blend.to.ground),blend.mix);
    scene.fog.color.set(blend.from.fog).lerp(new Color(blend.to.fog),blend.mix);
    scene.fog.far= index===4?265:index===5?300:350;
    sun.color.set(blend.from.light).lerp(new Color(blend.to.light),blend.mix);
    hemi.color.copy(sun.color);sun.position.set(route.roadCenter(z)-30,60,z-40);sun.target.position.set(route.roadCenter(z),0,z-60);
    sky.position.set(route.roadCenter(z),0,cameraZ);sunDisc.position.y=45-index*2.3;
    const base=Math.floor(distance/length)-1;
    for(let i=0;i<slots.length;i++){const wanted=base+i,slot=slots[((wanted%slots.length)+slots.length)%slots.length];if(slot.userData.index!==wanted)generate(slot,wanted);}
    if(hud){hud.textContent=c.name;const remaining=Math.max(0,(index+1)*CITY_LENGTH-distance);next.textContent=c.next?`NEXT ${c.next.toUpperCase()} · ${(remaining/1000).toFixed(2)} km`:'DELHI REACHED · FREE DRIVE';weather.textContent=c.weather;progress.value=c.next?(distance%CITY_LENGTH)/CITY_LENGTH:1;}
    const journey=journeyAt(distance),remainingHud=document.getElementById('delhi-remaining');
    if(remainingHud)remainingHud.textContent=journey.arrived?'JOURNEY COMPLETE · DELHI':`${(journey.remaining/1000).toFixed(2)} km TO DELHI`;
    document.getElementById('city-panel')?.classList.toggle('arrived',journey.arrived);
    if(index!==lastCity){lastCity=index;document.getElementById('city-panel')?.setAttribute('aria-label',`${c.name}. ${c.next?'Next destination '+c.next:'Destination reached'}`);}
  }
  function makeVehicle(distance){
    const c=cityAt(distance),r=Math.random();
    if(r<.12){
      const group=new Group(), wheels=[];
      block(group,'#414b4e',0,.67,0,.25,.2,1.65);
      block(group,'#a65b45',0,.9,-.05,.5,.35,.7);
      block(group,'#272f31',0,1.08,.45,.48,.16,.7);
      for(const dz of [-.85,.85]){const w=mesh(group,cylinder,'#283132',0,.37,dz,.37,.2,.37);w.rotation.z=Math.PI/2;wheels.push(w);}
      block(group,'#d2b899',0,1.5,.15,.55,.7,.4);
      mesh(group,sphere,'#354653',0,2.03,.1,.29,.3,.29);
      block(group,'#e9dfb6',0,.99,-.91,.23,.18,.08);
      block(group,'#9f443c',0,.85,.96,.25,.12,.08);
      return {group,wheels,halfW:.42,halfL:1.15};
    }
    if(c.style==='farm'&&r<.28){
      const group=new Group();tractor(group,0,0);return {group,wheels:[],halfW:1.25,halfL:1.6};
    }
    if((c.style==='market'||c.style==='village')&&r<.23){
      const group=new Group();block(group,'#d5ad46',0,.65,0,1.5,.8,2.5);block(group,'#426d4c',0,1.7,.3,1.6,.18,1.7);block(group,'#52787c',0,1.3,-.6,1.25,.5,.1);
      for(const side of [-1,1]){const w=mesh(group,cylinder,'#303532',side*.75,.35,.65,.34,.25,.34);w.rotation.z=Math.PI/2;}
      const front=mesh(group,cylinder,'#303532',0,.35,-.9,.3,.3,.3);front.rotation.z=Math.PI/2;
      return {group,wheels:[],halfW:.85,halfL:1.35};
    }
    if(['urban','metro','capital'].includes(c.style)&&r<.18){
      const group=new Group();block(group,c.style==='capital'?'#ad594b':'#719880',0,1.6,0,2.3,2.6,6.8);block(group,'#3e5965',0,2,-3.42,2,.9,.08);
      for(const side of [-1,1]){
        block(group,'#3e5965',side*1.16,2.2,0,.05,.85,5.8);
        for(const dz of [-2,2]){const w=mesh(group,cylinder,'#303532',side*1.13,.5,dz,.48,.3,.48);w.rotation.z=Math.PI/2;}
        block(group,'#f7e0ab',side*.8,.8,-3.46,.4,.2,.08);
      }return {group,wheels:[],halfW:1.2,halfL:3.45};
    }return null;
  }
  const trafficTemplates=new Map();
  function vehicle(distance){
    const source=makeVehicle(distance);
    if(!source)return null;
    // All primitives share the city geometry/material pools; only transforms are cloned.
    const key=cityAt(distance).style+':'+source.halfW;
    if(!trafficTemplates.has(key))trafficTemplates.set(key,source);
    const template=trafficTemplates.get(key);
    return {...template,group:template.group.clone(true),wheels:[]};
  }
  return {update,vehicle,reset:()=>{lastCity=-1;update(0,0,0);}};
}
