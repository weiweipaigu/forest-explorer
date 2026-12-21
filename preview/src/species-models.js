// Original low-poly cardstock silhouettes. Geometry uses +Z as forward.
export function buildSpeciesModel(id,g,{piece,rod,ball,THREE}){
 const p=(c,x,y,z,a,b,d)=>piece(g,c,x,y,z,a,b,d,ball);
 const r=(a,b,w,c)=>rod(g,a,b,w,c);
 const eye=(x,y,z)=>p('#242321',x,y,z,.035,.035,.025);
 const panel=(points,c,parent=g)=>{const shape=new THREE.Shape();shape.moveTo(...points[0]);for(const v of points.slice(1))shape.lineTo(...v);shape.closePath();const m=new THREE.Mesh(new THREE.ShapeGeometry(shape),piece(new THREE.Group(),c,0,0,0,1,1,1,ball).material.clone());m.material.side=THREE.DoubleSide;m.rotation.x=-Math.PI/2;parent.add(m);return m;};
 const sides=[-1,1];
 switch(id){
 case 'spider':
 p('#302f26',0,.05,-.16,.12,.12,.32);for(let i=0;i<6;i++)for(const s of sides)p('#d2bb69',s*.075,.12,-.38+i*.077,.022,.022,.025);p('#514a39',0,.04,.16,.09,.08,.11);
 for(const s of sides)for(let i=0;i<4;i++){let z=.18-i*.11;const a=[s*.08,.05,z],b=[s*(.29+i*.035),.13,z+.15-i*.07],c=[s*(.62-i*.02),-.03,z+.34-i*.22];r(a,b,.022,'#302e25');r(b,c,.014,'#302e25');p('#c3a34e',...b,.027,.027,.027);}break;
 case 'rhinoceros':
 p('#573a2b',0,.15,-.12,.24,.17,.33);p('#432d24',0,.17,.19,.22,.18,.20);p('#3b2820',0,.15,.37,.13,.12,.12);r([0,.21,.39],[0,.53,.53],.055,'#3b2820');for(const s of sides)r([0,.53,.53],[s*.10,.65,.57],.027,'#3b2820');r([0,.32,.17],[0,.40,.34],.06,'#432d24');
 for(const s of sides)for(let i=0;i<3;i++){let z=.18-i*.23;r([s*.15,.13,z],[s*.34,.04,z+.08],.035,'#49342a');r([s*.34,.04,z+.08],[s*.42,0,z+.17],.02,'#49342a');}break;
 case 'millipede':
 for(let i=0;i<14;i++){const z=.57-i*.085,x=.16*Math.sin(i*.24);p(i%2?'#534e42':'#696457',x,.06,z,.13,.062,.066);for(const s of sides)for(const dz of [-.022,.022])r([x+s*.06,.06,z+dz],[x+s*.15,0,z+dz+.035],.012,'#b58b62');}p('#514c42',0,.07,.66,.10,.07,.10);for(const s of sides)r([s*.05,.1,.70],[s*.11,.12,.84],.012,'#9c7954');break;
 case 'ratsnake':{
 const pts=[];for(let i=0;i<=24;i++){const u=i/24;pts.push(new THREE.Vector3(.48*Math.sin(u*Math.PI*2),.07+.16*(1-u)**4,.85-u*1.8));}
 for(let i=0;i<24;i++){const a=pts[i],b=pts[i+1],w=.078*(1-i/29);r(a.toArray(),b.toArray(),w,i%4===0?'#68523b':'#ad9964');for(const s of sides)p('#514a37',a.x+s*w*.72,a.y+.035,a.z,w*.28,.025,.055);}
 p('#b1a16c',0,.24,.92,.10,.07,.14);for(const s of sides){p('#493b2c',s*.08,.25,.91,.027,.024,.095);eye(s*.083,.27,.97);}break;}
 case 'treefrog':
 p('#78a94d',0,.13,0,.23,.15,.32);p('#92b85a',0,.17,.23,.25,.14,.20);
 for(const s of sides){p('#d0ae65',s*.17,.26,.28,.085,.09,.07);eye(s*.18,.27,.33);p('#648b43',s*.23,.11,-.14,.13,.10,.25);r([s*.20,.13,.15],[s*.35,.03,.32],.035,'#91b55c');r([s*.22,.11,-.22],[s*.36,.03,-.09],.04,'#759f48');for(let j=0;j<3;j++){const x=s*(.34+j*.04);r([s*.35,.03,.32],[x,.02,.43],.014,'#a5ba6a');p('#d2cb84',x,.02,.43,.029,.018,.029);p('#c98958',x,.025,-.06,.028,.018,.026);}p('#f2e5be',s*.22,.09,.01,.025,.055,.16);for(let k=0;k<3;k++)p('#3f4331',s*.243,.09,-.10+k*.08,.014,.018,.018);}break;
 case 'pheasant':
 p('#263d59',0,.36,0,.29,.28,.48);p('#263d59',0,.67,.30,.16,.27,.16);p('#e9e5d7',0,.90,.32,.09,.08,.12);p('#eee6d8',0,.57,-.14,.23,.10,.27);
 for(const s of sides){p('#663b48',s*.24,.38,0,.12,.18,.29);p('#bb4940',s*.13,.75,.36,.045,.075,.065);eye(s*.14,.78,.39);const leg=new THREE.Group();leg.name='walkleg:'+s;leg.position.set(s*.12,.20,.04);g.add(leg);rod(leg,[0,0,0],[s*.01,-.20,.06],.025,'#a3453c');rod(leg,[s*.01,-.20,.06],[s*.01,-.20,.14],.018,'#a3453c');}p('#eee8dc',0,.26,-.58,.14,.065,.48);r([0,.70,.39],[0,.68,.54],.036,'#9d9b87');break;
 case 'muntjac':
 p('#665448',0,.60,0,.30,.32,.58);p('#8c6549',0,.82,.39,.19,.32,.20);p('#a7784b',0,1.02,.56,.20,.18,.28);p('#514032',0,.98,.76,.10,.09,.09);
 for(const s of sides){p('#a87b51',s*.21,1.14,.47,.11,.19,.065);p('#6c4c39',s*.22,1.14,.51,.07,.13,.035);eye(s*.16,1.06,.68);for(const z of [-.34,.34]){const leg=new THREE.Group();leg.name='walkleg:'+(s*Math.sign(z));leg.position.set(s*.18,.48,z);g.add(leg);rod(leg,[0,0,0],[s*.02,-.37,.03],.065,'#9b663c');piece(leg,'#4b392e',s*.02,-.41,.05,.07,.08,.10,ball);}}p('#efe1c6',0,.50,-.56,.12,.10,.15);break;
 case 'bat':
 p('#534d49',0,.05,0,.13,.27,.12);p('#514846',0,-.19,.04,.12,.11,.10);p('#8b786a',0,-.20,.14,.055,.055,.025);
 for(const s of sides){p('#4b4144',s*.085,-.12,.06,.07,.085,.035);eye(s*.06,-.18,.13);const wing=p('#3e3944',s*.11,.04,.03,.09,.25,.12);wing.rotation.z=s*.15;r([s*.045,.26,0],[s*.05,.43,0],.024,'#423a37');r([s*.05,.43,0],[s*.08,.47,.055],.017,'#423a37');}break;
 case 'damselfly':
 p('#244d65',0,.04,.05,.06,.06,.22);r([0,.04,.08],[0,.04,-.67],.035,'#254c65');p('#1c3947',0,.055,.29,.09,.08,.08);
 for(const s of sides){eye(s*.07,.075,.32);const pivot=new THREE.Group();pivot.name='wing:'+s;g.add(pivot);for(const z of [-.03,.10]){const m=panel([[0,z],[s*.23,z-.07],[s*.70,z-.02],[s*.79,z+.06],[s*.32,z+.12]],'#345e70',pivot);m.position.y=.015;rod(pivot,[0,.02,-z],[s*.73,.02,-z-.05],.009,'#7892a0');}for(let i=0;i<3;i++)r([s*.03,0,.15-i*.08],[s*.15,-.06,.24-i*.10],.01,'#253c43');}break;
 case 'moth':
 p('#8e7960',0,.06,0,.10,.09,.34);
 for(const s of sides){
  const pivot=new THREE.Group();pivot.name='wing:'+s;g.add(pivot);
  const fore=[[0,.19],[s*.42,.38],[s*.78,.42],[s*.86,.30],[s*.75,.08],[s*.55,-.13],[s*.12,-.18],[0,-.05]];
  const hind=[[0,.02],[s*.47,.03],[s*.64,-.14],[s*.59,-.36],[s*.38,-.48],[s*.14,-.42],[0,-.22]];
  panel(fore.map(([x,z])=>[x,-z]),'#9a8875',pivot);const rear=panel(hind.map(([x,z])=>[x,-z]),'#927c63',pivot);rear.position.y=-.012;
  const spot=(x,z,radius)=>{for(const [color,r,y] of [['#443a37',radius,.022],['#c4b38e',radius*.81,.029],['#788575',radius*.62,.036],['#302f2b',radius*.26,.043]])piece(pivot,color,s*x,y,z,r,.009,r*.83,ball);};
  spot(.46,.17,.109);spot(.36,-.24,.138);
  for(const [z,offset] of [[.02,0],[-.36,-.05]])for(let j=0;j<6;j++){const x=.18+j*.075+offset,zz=z+.026*Math.sin(j*2);rod(pivot,[s*x,.016,zz],[s*(x+.075),.016,z+.026*Math.sin((j+1)*2)],.012,'#5f5149');}
  rod(g,[s*.025,.07,.28],[s*.16,.08,.43],.016,'#a08b68');
 }break;
 case 'barbet':
 p('#69944c',0,.31,0,.23,.28,.34);p('#84a653',0,.57,.18,.20,.21,.20);p('#d5a13d',0,.72,.31,.12,.06,.075);p('#c65032',0,.43,.34,.13,.065,.055);p('#354f70',0,.59,.34,.16,.10,.06);for(const s of sides)p('#e3a848',s*.12,.54,.33,.06,.055,.05);
 for(const s of sides){p('#4d783d',s*.20,.30,-.02,.08,.20,.24);eye(s*.15,.63,.29);r([s*.09,.14,0],[s*.10,-.03,.07],.022,'#77755b');}r([0,.57,.33],[0,.58,.54],.055,'#34332d');p('#507c43',0,.24,-.38,.12,.07,.24);break;
 default:return false;
 }return true;
}
