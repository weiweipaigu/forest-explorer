// Pure, deterministic behavior; visual exaggeration for readable observations.
export function wildlifePose(kind,t,distance){
 const near=distance<2.1;
 if(kind==='bird'){const p=t%5;const hop=p<.45?Math.sin(p/.45*Math.PI)*.18:0;return {x:.28*Math.sin(t*.5),y:hop,z:.22*Math.sin(t*.8),turn:Math.sin(t*.6)*.8,wing:0,sway:0};}
 if(kind==='marten'){const a=t*.55;return {x:.75*Math.sin(a),y:0,z:.60*Math.cos(a),turn:Math.atan2(.75*Math.cos(a),-.60*Math.sin(a)),wing:0,sway:0};}
 if(kind==='frog'){const phase=(t%4)/4;const jump=near&&phase<.22?Math.sin(phase/.22*Math.PI):0;return {x:near?.25*Math.min(phase/.22,1):0,y:jump*.42,z:0,turn:.25,wing:0,sway:0};}
 if(kind==='butterfly'){const a=t*(near?1.8:1.1);return {x:Math.cos(a)*.60,y:.16*Math.sin(a*2),z:Math.sin(a)*.45,turn:-a,wing:.24+.85*Math.abs(Math.sin(t*15)),sway:0};}
 if(kind==='beetle'){const a=t*.7;return {x:Math.sin(a)*.31,y:0,z:Math.cos(a)*.19,turn:a+Math.PI/2,wing:0,sway:0};}
 return {x:0,y:0,z:0,turn:0,wing:0,sway:Math.sin(t*1.7)*.045};
}
