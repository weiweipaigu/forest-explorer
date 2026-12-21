// Pure, deterministic behavior; visual exaggeration for readable observations.
export function wildlifePose(kind,t,distance){
 const near=distance<2.1;
 if(kind==='bird'){const p=t%5;const hop=p<.45?Math.sin(p/.45*Math.PI)*.18:0;return {x:.28*Math.sin(t*.5),y:hop,z:.22*Math.sin(t*.8),turn:Math.sin(t*.6)*.8,wing:0,sway:0};}
 if(kind==='marten'){const a=t*.55;return {x:.75*Math.sin(a),y:0,z:.60*Math.cos(a),turn:Math.atan2(.75*Math.cos(a),-.60*Math.sin(a)),wing:0,sway:0};}
 if(kind==='frog'){const phase=(t%4)/4;const jump=near&&phase<.22?Math.sin(phase/.22*Math.PI):0;return {x:near?.25*Math.min(phase/.22,1):0,y:jump*.42,z:0,turn:.25,wing:0,sway:0};}
 if(kind==='butterfly'){const a=t*(near?1.8:1.1);return {x:Math.cos(a)*.60,y:.16*Math.sin(a*2),z:Math.sin(a)*.45,turn:-a,wing:.24+.85*Math.abs(Math.sin(t*15)),sway:0};}
 if(kind==='beetle'){const a=t*.7;return {x:Math.sin(a)*.31,y:0,z:Math.cos(a)*.19,turn:a+Math.PI/2,wing:0,sway:0};}
 const wave=(rate)=>Math.sin(t*rate), hop=(period,duration,height)=>{const p=t%period;return p<duration?Math.sin(p/duration*Math.PI)*height:0;};
 if(kind==='muntjac'||kind==='pheasant'){const a=t*(kind==='muntjac'?.42:.62),rx=kind==='muntjac'?.65:.48,rz=.38;return {x:rx*Math.sin(a),y:hop(1.1,.55,.045),z:rz*Math.cos(a),turn:Math.atan2(rx*Math.cos(a),-rz*Math.sin(a)),wing:0,sway:wave(3)*.035};}
 if(kind==='barbet')return {x:.22*wave(.7),y:hop(4,.45,.13),z:0,turn:Math.PI/2+wave(.9)*.30,wing:0,sway:wave(2)*.06};
 if(kind==='treefrog')return {x:.09*wave(.85),y:hop(6,.55,.09),z:0,turn:wave(.65)*.24,wing:0,sway:wave(2.4)*.065};
 if(kind==='moth')return {x:0,y:0,z:0,turn:0,wing:.12+.42*Math.pow(Math.max(0,wave(2.2)),6),sway:0};
 if(kind==='damselfly')return {x:.32*wave(1.1),y:.16+.14*wave(2.2),z:.20*wave(.9),turn:wave(1.1)*.7,wing:.2+.8*Math.abs(wave(17)),sway:0};
 if(kind==='spider')return {x:.11*wave(.75),y:.13*wave(.55),z:0,turn:0,wing:0,sway:0};
 if(kind==='bat')return {x:0,y:0,z:0,turn:wave(.65)*.10,wing:0,sway:wave(1.2)*.075};
 if(kind==='millipede'||kind==='rhinoceros'||kind==='ratsnake')return {x:.22*wave(.8),y:0,z:kind==='millipede'?.30*wave(.65):0,turn:kind==='millipede'?wave(.65)*.7:Math.PI/2+wave(.8)*.15,wing:0,sway:wave(2)*.035};
 return {x:0,y:0,z:0,turn:0,wing:0,sway:Math.sin(t*1.7)*.045};
}
