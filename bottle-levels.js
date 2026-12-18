import {bottleStock,extraBottles} from './inventory.js?v=100';

export function bottleLevels(material,units={}){
 const capacity=material.capacity??(material.kind==='Esencia'?(units.quarterMl??62.5)*4:material.id==='alcohol'?(units.gallonMl??4000):null);
 const first=bottleStock(material);
 if(!capacity&&first>0)return [];
 const containers=[{stock:first,capacity},...extraBottles(material)].filter(b=>b.capacity>0);
 if(!containers.length)return [];
 let full=0;
 const partial=[];
 for(const bottle of containers){
  const fraction=bottle.stock/bottle.capacity;
  full+=Math.floor(fraction);
  if(fraction%1>0)partial.push(fraction%1);
 }
 if(!full&&!partial.length)return [{level:0,count:1}];
 const filled=full>2||full+partial.length>3?[{level:1,count:full}]:Array.from({length:full},()=>({level:1,count:1}));
 const groups=new Map();
 for(const level of partial)groups.set(level,(groups.get(level)??0)+1);
 return [...filled.filter(b=>b.count),...Array.from(groups,([level,count])=>({level,count}))];
}

export function bottleGraphic(material,units){
 const levels=bottleLevels(material,units);
 if(!levels.length)return '';
 const label=levels.map(({level,count})=>count+' × '+Number((level*100).toFixed(2))+' %').join(', ');
 const icons=levels.slice(0,3).map(({level,count})=>{
  const height=14*level;
  return `<svg aria-hidden="true" width="14" height="22" viewBox="0 0 14 22">
   <path fill="white" stroke="black" stroke-width="1.3" d="M4 2h6v3l3 2v12q0 2-2 2H3q-2 0-2-2V7l3-2Z"/>
   <path fill="black" d="M3 0h8v3H3z"/>
   <rect x="2" y="${20-height}" width="10" height="${height}" rx="1" fill="black"/>
  </svg>${count>1?'×'+count:''}`;
 }).join('');
 const more=levels.slice(3).reduce((n,b)=>n+b.count,0);
 return `<span class="bottle-levels" role="img" aria-label="Llenado de frascos: ${label}" title="${label}">${icons}${more?' +'+more:''}</span>`;
}
