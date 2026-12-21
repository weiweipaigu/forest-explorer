import {species} from './species-data.js?v=032';
export const palette={ground:'#a5ac83',path:'#d8bd90',water:'#609e99',trunk:'#79583e',leaf:['#40664b','#6c8956','#8c9e63']};
export const spawn={x:0,z:8};
export const bounds={minX:-22,maxX:22,minZ:-38,maxZ:16};
export const stream={x:5.8,width:2.4,bridgeZ:1,bridgeHalf:1.25,bridges:[1,-24]};
export const trees=[[-9,-9,1.5],[-5,-10,1.3],[-1,-10,1.4],[3,-9,1.1],[9,-10,1.5],[10,-5,1.2],[-10,-3,1.3],[-5,-4,1.1],[-9,4,1.4],[-10,7,1.1],[11,6,1.3],[11,11,1.1],[-11,10,1.2],[2,-5,1.1],[-2,-7,.85],[-16,-8,1.6],[-18,3,1.4],[-17,-17,1.7],[-12,-21,1.5],[-20,-27,1.8],[-15,-33,1.6],[-7,-35,1.7],[-1,-36,1.5],[3,-33,1.1],[12,-34,1.6],[19,-30,1.7],[18,-19,1.5],[14,-13,1.3],[19,-3,1.5],[20,10,1.3],[-4,-18,1.4],[-10,-14,1.3],[11,-22,1.2]];
export const ferns=[[-3,7],[-10,5],[-9,-1],[-3,-4],[2,-7],[3,4],[8,5],[9,-3],[-9,-6],[-6,-8],[1,-10],[10,0],[-16,-14],[-11,-24],[-18,-31],[-5,-26],[-3,-32],[2,-20],[9,-30],[14,-26],[18,-10],[17,4]];
export const logs=[{x:-6,z:-1,angle:.35,length:4},{x:9,z:-1,angle:1.2,length:2.8}];
export const rocks=[[-4,1,.9],[3,-3,.75],[8,3,.7],[4,6,.8],[8,-7,1],[-8,-7,.8],[-3,-10,.65],[3,-18,.9],[3,-29,1.1],[9,-28,.85],[-12,-17,1.2],[-17,-25,1.0],[15,-20,1.2],[19,-32,1.3]];
export const observations=[{id:'wood',x:-6,z:1.5,target:{x:-6,y:1,z:-.55},title:'倒木上的木耳',text:'木耳類真菌常在腐朽木材上生長，協助分解有機物。觀察耳狀子實體與木材的關係。此處為類群示意，不能作為食用鑑定。'},{id:'inkcap',x:8.1,z:1.2,target:{x:8.1,y:.5,z:.1},title:'倒木旁的鬼傘',text:'鬼傘類真菌的菌傘常見放射狀細紋，部分種類成熟後會自溶，形成墨汁般的液體。這裡是類群示意，不作食用鑑定。'},{id:'stream',x:3.2,z:-5,target:{x:4.35,y:.25,z:-5},title:'溪流的微棲地',text:'石縫、緩流與急流形成不同的微棲地。水生昆蟲和其他小動物可利用這些環境躲藏或覓食。'}];
export const wildlife=[
 {id:'stick',kind:'stick',x:-2.2,z:5.1,target:{x:-2.9,y:.9,z:5.3},...species.stick},
 {id:'frog',kind:'frog',x:3.5,z:-1.5,target:{x:4.15,y:.20,z:-1.9},...species.frog},
 {id:'beetle',kind:'beetle',x:-7.4,z:2.5,target:{x:-7.4,y:.12,z:2.1},...species.beetle},
 {id:'butterfly',kind:'butterfly',x:1.5,z:9.5,target:{x:2.3,y:1.15,z:9.2},...species.butterfly},
 {id:'bird',kind:'bird',x:3,z:-27,target:{x:4.1,y:.55,z:-28},...species.bird},
 {id:'marten',kind:'marten',x:-15,z:-26,target:{x:-16,y:.1,z:-27},...species.marten}
];

export const zones=[{id:'entrance',title:'森林入口',x:0,z:8},{id:'understory',title:'林下步道',x:-6,z:-8},{id:'upstream',title:'溪流上游',x:3,z:-27},{id:'deep',title:'深林坡地',x:-15,z:-26},{id:'east',title:'溪東林地',x:14,z:-24}];
export function groundHeight(x,z){if(z>=-12)return 0;const f=Math.min(1,(-z-12)/10);const bank=Math.min(1,Math.max(0,(Math.abs(x-stream.x)-2)/6));return f*bank*(.75+.40*Math.sin(x*.23)*Math.cos(z*.18));}
