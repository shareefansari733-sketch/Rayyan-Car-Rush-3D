// Procedural Scorpio-inspired proportions; shared geometry keeps the model inexpensive.
export function createScorpio(api) {
  const v=api.sports('#e8e5da');
  const g=v.group;
  for(const child of [...g.children])if(!v.wheels.includes(child))g.remove(child);
  const paint=api.paint('#e8e5da'), glass=api.paint('#263d46'), chrome=api.paint('#aab4b8');
  function box(w,h,d,m,x,y,z){const mesh=api.box(m,x,y,z);mesh.scale.set(w,h,d);g.add(mesh);return mesh;}
  box(2.02,.3,4.4,api.dark,0,.5,0);
  box(1.98,.78,4.32,paint,0,1.02,0);
  box(1.86,.92,2.95,paint,0,1.78,.5);
  box(1.9,.12,3.1,paint,0,2.29,.48);
  box(1.69,.66,.04,glass,0,1.84,-1.);
  box(1.64,.61,.05,glass,0,1.84,2.);
  box(1.83,.12,1.2,paint,0,1.45,-1.52);
  box(1.1,.52,.09,api.dark,0,1.1,-2.19);
  for(let i=-2;i<=2;i++)box(.085,.43,.11,chrome,i*.21,1.1,-2.25);
  box(.23,.1,.12,chrome,0,1.2,-2.28);
  box(1.98,.24,.16,api.dark,0,.65,-2.23);
  box(.9,.16,.05,chrome,0,.58,-2.32);
  for(const side of [-1,1]){
    box(.39,.3,.08,chrome,side*.77,1.18,-2.21);
    box(.29,.17,.1,api.white,side*.77,1.2,-2.26);
    box(.36,.045,.11,api.white,side*.77,.99,-2.26);
    box(.17,.12,.08,api.white,side*.78,.68,-2.33);
    for(const z of [-.47,.53,1.48])box(.035,.58,.76,glass,side*.943,1.85,z);
    for(const z of [-.95,.02,1.02])box(.045,.79,.08,paint,side*.968,1.79,z);
    for(const z of [-.25,.78]){box(.06,.055,.2,chrome,side*1.0,1.44,z);box(.025,.52,.025,api.dark,side*.998,1.04,z+.43);}
    box(.24,.2,.33,paint,side*1.09,1.68,-.9);
    box(.14,.13,3,api.dark,side*.71,2.42,.5);
    box(.17,.1,2.9,chrome,side*1.03,.48,.3);
    box(.22,.72,.09,api.tail,side*.84,1.35,2.2);
    box(.18,.12,.1,api.white,side*.84,1.2,2.25);
    for(const z of [-1.35,1.35])box(.12,.17,.95,api.dark,side*1.01,.91,z);
  }
  box(1.93,.22,.19,api.dark,0,.62,2.25);
  box(.58,.2,.04,api.white,-.43,.94,2.2);
  // Rear mounted spare wheel, a defining detail of the Scorpio Classic.
  const spare=api.spare();spare.position.set(.31,1.38,2.35);g.add(spare);
  for(const w of v.wheels){w.scale.set(1.08,1.16,1.16);w.position.y=.44;}
  v.halfW=1.12;v.halfL=2.55;api.shadow(g);return v;
}
