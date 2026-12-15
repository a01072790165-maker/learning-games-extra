import {toCell,toWorld,walkable,roadSet} from './village/grid.mjs';
import {at} from './village/core.mjs';

// Tree canopies cover a full tile; only their trunks should block a stroll.
export function meadowFloor(state){
 const trees=state.buildings.filter(b=>b.type==='tree').map(b=>toWorld(b.x,b.y));
 const roads=roadSet(state),cells=new Set();
 for(let x=0;x<18;x++)for(let y=0;y<18;y++)if(walkable(state,x,y,roads)||at(state,x,y)?.type==='tree')cells.add(x+','+y);
 return indexMeadow(trees,cells,toCell);
}
// A tree stands at a tile centre. Its .64 radius is smaller than half a tile (1.2).
function indexMeadow(trees,cells,toCell){
 const side=18,open=new Uint8Array(side*side),trunk=new Array(open.length);
 const inside=(x,z)=>x>=0&&x<side&&z>=0&&z<side;
 for(const key of cells){const [x,z]=key.split(',').map(Number);if(inside(x,z))open[z*side+x]=1;}
 for(const t of trees){const {gx,gy}=toCell(t.x,t.z);if(inside(gx,gy))trunk[gy*side+gx]=t;}
 return (x,z)=>{
  const lo=toCell(x-.28,z-.28),hi=toCell(x+.28,z+.28);
  if(!inside(lo.gx,lo.gy)||!inside(hi.gx,hi.gy))return false;
  const a=lo.gy*side,b=hi.gy*side;
  if(!open[a+lo.gx]||!open[a+hi.gx]||!open[b+lo.gx]||!open[b+hi.gx])return false;
  const {gx,gy}=toCell(x,z),t=trunk[gy*side+gx];
  return !t||Math.hypot(x-t.x,z-t.z)>.64;
 };
}
export function meadowStep(p,v,distance,canStand){
 const next={x:p.x,z:p.z},n=Math.max(1,Math.ceil(distance/.08)),d=distance/n;
 for(let i=0;i<n;i++){
  if(canStand(next.x+v.x*d,next.z))next.x+=v.x*d;
  if(canStand(next.x,next.z+v.z*d))next.z+=v.z*d;
 }
 return next;
}
