// Six original low-poly cardstock models. Local +Z faces forward; meshes ride existing actor anchors.
const SIDES = [-1, 1];
const rigs = new WeakMap();

export function buildRemainingModel(id, model, {piece, rod, ball, THREE}) {
  const rig = [];
  const p = (color,x,y,z,w,h,d,parent=model) => piece(parent,color,x,y,z,w,h,d,ball);
  const r = (a,b,radius,color,parent=model) => rod(parent,a,b,radius,color);
  function pivot(name,x=0,y=0,z=0,parent=model) {
    const g = new THREE.Group();
    g.name = name;
    g.position.set(x,y,z);
    parent.add(g);
    return g;
  }
  // Cut cardstock silhouette. XY profiles are turned onto XZ or YZ as needed.
  const materialCache = new Map();
  function flat(points,color,parent=model,axis='XZ',height=0) {
    const shape = new THREE.Shape();
    shape.moveTo(...points[0]);
    for (const pt of points.slice(1)) shape.lineTo(...pt);
    shape.closePath();
    let material = materialCache.get(color);
    if (!material) {
      material = p(color,0,0,0,1,1,1,new THREE.Group()).material;
      materialCache.set(color,material);
    }
    const geometry = new THREE.ExtrudeGeometry(shape,{depth:.007,bevelEnabled:false});
    const card = new THREE.Mesh(geometry,material);
    if (axis==='XZ') {
      card.rotation.x = Math.PI/2;
      card.position.y = height;
    } else {
      card.rotation.y = -Math.PI/2;
      card.position.x = height;
    }
    card.castShadow = true;
    parent.add(card);
    return card;
  }
  const eye=(x,y,z,parent=model)=>p('#282723',x,y,z,.029,.034,.031,parent);
  const animate=(part,axis,fn)=>rig.push((t)=>{part.rotation[axis]=fn(t);});

  if (id==='bluebottle') {
    // Scalloped, tailless Graphium hindwing; turquoise spots form one continuous transverse band.
    p('#303531',0,.067,-.04,.052,.052,.30);
    p('#2c3030',0,.08,.21,.065,.061,.086);
    for (const s of SIDES) {
      const panel=pivot('graphium-wing-'+s,0,.045);
      const sheet=(points,color,height=0)=>flat(points.map(([x,z])=>[s*x,z]),color,panel,'XZ',height);
      sheet([[0,.18],[.38,.50],[.71,.63],[.84,.50],[.73,.24],[.46,.02],[.05,-.17]],'#292e2d');
      sheet([[0,.032],[.41,.21],[.57,.06],[.60,-.07],[.54,-.13],[.57,-.21],[.48,-.25],[.46,-.36],[.31,-.43],[.16,-.40],[.05,-.29]],'#303535',-.017);
      const patches=[
        [[.33,.18],[.40,.26],[.45,.23],[.38,.14]], [[.40,.27],[.46,.35],[.52,.32],[.46,.24]],
        [[.47,.36],[.53,.45],[.59,.42],[.53,.34]], [[.54,.46],[.60,.53],[.65,.49],[.60,.43]],
        [[.28,.08],[.34,.17],[.39,.13],[.32,.045]], [[.21,-.043],[.27,.063],[.32,.038],[.28,-.063]],
        [[.15,-.16],[.20,-.050],[.27,-.069],[.23,-.17]], [[.13,-.255],[.15,-.169],[.22,-.179],[.19,-.269]]
      ];
      patches.forEach((v,i)=>sheet(v,i%3===1?'#55bcba':'#69c9c4',.013));
      // Backside printing keeps the identification band visible from below an open fold.
      patches.forEach((v,i)=>sheet(v,i%3===0?'#70a6aa':'#79b0ac',-.030));
      for (let i=0;i<4;i++) p('#e0dfc0',s*(.32+i*.062),-.010,-.36+i*.051,.013,.009,.021,panel);
      r([s*.025,.085,.245],[s*.115,.12,.388],.008,'#393b34');
      p('#333732',s*.120,.12,.397,.017,.012,.022);
      animate(panel,'z',t=>s*(.16+.95*Math.abs(Math.sin(t*14))));
    }
  } else if (id==='grasshopper') {
    // Long folded green tegmina, angular heavy hind femora, rose-pink flight wings shown only in a hop.
    p('#526747',0,.25,-.12,.16,.17,.44);
    p('#708852',0,.30,.23,.123,.135,.17);
    p('#80975c',0,.31,.397,.108,.135,.115);
    p('#61784e',0,.20,.384,.086,.047,.097);
    for (const s of SIDES) {
      eye(s*.091,.366,.425);
      r([s*.041,.426,.448],[s*.17,.58,.64],.010,'#596d42');
      r([s*.17,.58,.64],[s*.21,.638,.72],.006,'#79834f');
      const flight=pivot('locust-flight-'+s,0,.319,-.03);
      flat([[0,.16],[s*.36,.10],[s*.52,-.24],[s*.42,-.42],[s*.18,-.47],[0,-.32]],'#ba736d',flight,'XZ',-.057);
      flat([[s*.095,.10],[s*.26,.087],[s*.34,-.30],[s*.20,-.41]],'#d29486',flight,'XZ',-.042);
      for(const f of [.22,.33,.45]) r([s*.025,-.04,.086],[s*f,-.04,-.31],.008,'#886f58',flight);
      const tegmen=pivot('locust-tegmen-'+s,s*.07,.384,-.02);
      const shell=flat([[0,.17],[s*.08,.06],[s*.10,-.17],[s*.072,-.41],[s*.017,-.55],[-s*.025,-.38]],'#7f9461',tegmen);
      shell.rotation.z=s*-.19;
      r([s*.024,.006,.104],[s*.053,.006,-.40],.010,'#a6ad71',tegmen);
      const hind=pivot('locust-hindleg-'+s,s*.118,.202,-.16);
      const femur=p('#738650',s*.15,.028,.087,.091,.100,.211,hind);
      femur.rotation.y=s*.58;
      r([s*.24,.092,.224],[s*.32,-.145,-.236],.035,'#84955e',hind);
      r([s*.32,-.145,-.236],[s*.38,-.195,-.322],.024,'#65764b',hind);
      for (let i=0;i<4;i++) r([s*(.27+i*.012),.045-i*.041,.15-i*.081],[s*(.32+i*.012),.08-i*.041,.082-i*.081],.010,'#576b46',hind);
      for (const [index,z] of [.10,.29].entries()) {
        const leg=pivot('locust-frontleg-'+s+'-'+index,s*.089,.20,z);
        r([0,0,0],[s*.128,-.095,.085],.027,'#849462',leg);
        r([s*.128,-.095,.085],[s*.172,-.193,.174],.019,'#65794d',leg);
        animate(leg,'x',t=>.13*Math.sin(t*7+s*Math.PI/2+index*Math.PI));
      }
      const jump=t=>{const phase=t%3.8;return phase<.62?Math.sin(phase/.62*Math.PI):0;};
      animate(hind,'x',t=>-.44*jump(t));
      animate(tegmen,'z',t=>s*(.17+.76*jump(t)));
      flight.visible=false;
      rig.push(t=>{const lift=jump(t);flight.visible=lift>.12;flight.rotation.z=s*(1.30*(1-lift));});
    }
  } else if (id==='stag') {
    // Broad, flattened closed elytra, a central suture, and two heavy toothed mandibles.
    p('#373633',0,.105,-.156,.218,.108,.333);
    p('#272725',0,.129,.136,.189,.116,.175);
    p('#2f2c2a',0,.137,.305,.172,.088,.125);
    r([0,.213,-.405],[0,.225,.05],.011,'#70665a');
    for (const s of SIDES) {
      const glint=p('#4e4942',s*.104,.194,-.16,.067,.016,.20);
      glint.rotation.z=s*-.24;
      eye(s*.155,.172,.356);
      const jaw=pivot('stag-mandible-'+s,s*.107,.131,.352);
      const curve=[[0,0,0],[s*.11,0,.105],[s*.14,.006,.234],[s*.095,.012,.354],[s*.026,.018,.431]];
      for(let i=1;i<curve.length;i++) r(curve[i-1],curve[i],.053-i*.006,'#302d28',jaw);
      for(const [i,tipZ] of [[1,.143],[2,.266],[3,.379]]) r(curve[i],[curve[i][0]-s*.081,.018,tipZ],.018,'#4b4138',jaw);
      animate(jaw,'y',t=>s*(.11+.07*Math.sin(t*2.1)));
      r([s*.144,.123,.346],[s*.245,.131,.405],.012,'#504638');
      p('#594d3e',s*.247,.131,.407,.027,.018,.020);
      for (let i=0;i<3;i++) {
        const leg=pivot('stag-leg-'+s+'-'+i,s*.126,.094,.18-i*.18);
        const z=.10-i*.087;
        r([0,0,0],[s*.146,-.02,z],.027,'#464038',leg);
        r([s*.146,-.02,z],[s*.225,-.085,z+.055],.019,'#39342c',leg);
        r([s*.225,-.085,z+.055],[s*.273,-.086,z+.102],.012,'#53473b',leg);
        animate(leg,'y',t=>.25*Math.sin(t*9+(s===1?0:Math.PI)+i*Math.PI));
      }
    }
  } else if (id==='watersnake') {
    // Low olive head with raised eyes, pale underside, and a thick continuous folding body.
    const neck=pivot('watersnake-head',0,.104,.531);
    p('#747850',0,.021,.071,.109,.077,.158,neck);
    p('#adb18a',0,-.026,.116,.094,.027,.105,neck);
    p('#787e55',0,.005,.189,.081,.051,.067,neck);
    for (const s of SIDES) {
      p('#a9a783',s*.066,.064,.130,.039,.028,.033,neck);
      eye(s*.082,.071,.148,neck);
      p('#544e3b',s*.033,.048,.225,.010,.010,.012,neck);
      r([s*.074,-.009,.105],[s*.066,-.011,.211],.009,'#625d43',neck);
    }
    const rings=25, sides=10, vertices=[], indices=[], colors=[], uv=[];
    const olive=new THREE.Color('#777c54'), dark=new THREE.Color('#636747'), belly=new THREE.Color('#b3b28a');
    for (let i=0;i<=rings;i++) {
      const u=i/rings, z=.56-u*1.70;
      const w=(.094+.031*Math.sin(Math.PI*Math.pow(u,.78)))*(1-.96*Math.pow(u,2.7));
      const h=w*.76;
      for (let j=0;j<=sides;j++) {
        const a=j/sides*Math.PI*2, dy=Math.sin(a);
        vertices.push(w*Math.cos(a)+.15*u*Math.sin(u*6.7), .018+h*(1+dy), z);
        const color=dy<-.46?belly:dy>.30?olive:dark;
        colors.push(color.r,color.g,color.b);uv.push(j/sides,u);
        if(i&&j) {
          const n=i*(sides+1)+j,k=n-sides-1;
          indices.push(k-1,n-1,k,k,n-1,n);
        }
      }
    }
    const geometry=new THREE.BufferGeometry();
    const position=new THREE.Float32BufferAttribute(vertices,3);
    position.setUsage(THREE.DynamicDrawUsage);
    geometry.setAttribute('position',position);
    geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    geometry.computeBoundingSphere();
    geometry.boundingSphere.radius+=.15;
    const material=p('#ffffff',0,0,0,1,1,1,new THREE.Group()).material.clone();
    material.vertexColors=true;
    const body=new THREE.Mesh(geometry,material);
    body.name='watersnake-spine';
    body.castShadow=true;
    model.add(body);
    rig.push(t=>{
      for(let i=0;i<=rings;i++) {
        const u=i/rings, shift=.12*u*(Math.sin(u*7.1-t*2.45)-Math.sin(u*7.1));
        for(let j=0;j<=sides;j++) {
          const n=i*(sides+1)+j;
          position.setX(n,vertices[n*3]+shift);
        }
      }
      position.needsUpdate=true;
      neck.rotation.y=.11*Math.sin(t*2.45);
    });
  } else if (id==='bitterling') {
    // Laterally compressed body, dark rear stripe, red-edged dorsal and anal fins (adult male).
    p('#a8b7a1',0,.017,.005,.100,.201,.441);
    p('#d2d1ad',0,-.045,.197,.084,.128,.191);
    p('#545c48',0,.041,.400,.044,.039,.041);
    const fin=(v,c,parent=model,height=0)=>flat(v,c,parent,'YZ',height);
    fin([[-.25,.09],[-.27,.214],[-.148,.289],[.076,.211],[.16,.110]],'#9b6557');
    fin([[-.25,.093],[-.23,.179],[-.145,.218],[.072,.175],[.14,.105]],'#83967d',model,.009);
    fin([[-.26,-.035],[-.26,-.195],[-.095,-.223],[.061,-.141]],'#9b625a');
    fin([[-.245,-.049],[-.226,-.156],[-.099,-.176],[.045,-.128]],'#9da183',model,.009);
    const tail=pivot('bitterling-tail',0,.001,-.350);
    p('#8f9c86',0,.001,-.051,.055,.070,.101,tail);
    fin([[.036,.063],[-.152,.145],[-.288,.142],[-.195,.009],[-.268,-.135],[-.145,-.142],[.037,-.046]],'#9ca491',tail);
    for (const s of SIDES) {
      p('#b25e4c',s*.075,.077,.316,.033,.047,.045);
      eye(s*.090,.070,.327);
      const stripe=p('#465e58',s*.071,-.011,-.213,.024,.019,.147);
      stripe.rotation.y=s*-.22;
      fin([[.020,.028],[-.25,.022],[-.245,-.02],[.041,-.015]],'#53655d',tail,s*.011);
      const sideFin=pivot('bitterling-pectoral-'+s,s*.080,-.025,.155);
      fin([[.045,0],[-.103,.012],[-.174,-.089],[-.012,-.049]],'#a39573',sideFin,s*.015);
      animate(sideFin,'y',t=>s*(.14+.25*Math.sin(t*6)));
    }
    animate(tail,'y',t=>.30*Math.sin(t*8.9));
  } else if (id==='squirrel') {
    // Gray-olive upper coat, rufous underside, upright plume tail and four individually posed paws.
    p('#77705b',0,.336,-.089,.219,.244,.391);
    p('#a05e41',0,.222,.043,.166,.147,.287);
    p('#7d765f',0,.496,.190,.160,.215,.162);
    const head=pivot('squirrel-head',0,.622,.246);
    p('#81775b',0,.062,.066,.162,.154,.17,head);
    p('#9e8061',0,.001,.187,.098,.086,.113,head);
    p('#3b3028',0,.016,.268,.048,.036,.047,head);
    for (const s of SIDES) {
      p('#716747',s*.120,.171,.025,.070,.105,.051,head);
      p('#ac896a',s*.134,.170,.061,.039,.070,.019,head);
      eye(s*.116,.082,.172,head);
      p('#efe1b9',s*.126,.093,.185,.010,.013,.012,head);
      p('#777058',s*.137,.268,-.207,.121,.138,.185);
      for (const [index,z] of [-.185,.174].entries()) {
        const leg=pivot('squirrel-leg-'+s+'-'+index,s*.122,.186,z);
        r([0,0,0],[s*.019,-.135,.032],.044,'#846d51',leg);
        p('#695945',s*.024,-.150,.072,.050,.041,.078,leg);
        animate(leg,'x',t=>.29*Math.sin(t*8+(s===1?0:Math.PI)+index*Math.PI));
      }
    }
    const tail=pivot('squirrel-tail',0,.342,-.337);
    for (const [i,[y,z,w,h,d]] of [[.095,-.117,.124,.124,.199],[.291,-.220,.156,.207,.178],[.492,-.252,.181,.241,.170],[.676,-.207,.134,.198,.159],[.799,-.138,.093,.120,.115]].entries()) {
      const tuft=p(i%2?'#8b7f62':'#70684f',0,y,z,w,h,d,tail);
      tuft.rotation.x=i<2?.25:-.26;
      p('#a18f6e',-.054,y-.015,z+.025,w*.55,h*.77,d*.79,tail);
    }
    animate(tail,'z',t=>.20*Math.sin(t*2.2));
    animate(tail,'x',t=>.10*Math.sin(t*3.2+.4));
    animate(head,'y',t=>.20*Math.sin(t*2.2+.8));
  } else {
    return false;
  }
  rigs.set(model,rig);
  return true;
}

export function articulateRemainingModel(id, model, time) {
  const rig = rigs.get(model);
  if (rig) for (const pose of rig) pose(time);
}
