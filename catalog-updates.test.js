import test from 'node:test';
import assert from 'node:assert/strict';
import {catalogForState,setCatalogPrices} from './material-registry.js';
import {catalogPrintPages} from './official-catalog.js';
import {bimonthlySales} from './aura.js';

test('la tarifa parte del precio efectivo anterior y respeta nuevas ediciones',()=>{
 const products=['Diseñador','Nicho','Nicho'].map((line,i)=>({id:'0'+i,name:'Prueba',line,price50:499,price100:759}));
 const state={catalogPriceOverrides:{'00':{price50:1,price100:700},'01':{price50:1,price100:700.01},'02':{price50:1,price100:699}}};
 const prices=s=>catalogForState(products,s).map(p=>[p.price50,p.price100]);
 assert.deepEqual(prices(state),[[429,649],[499,759],[459,699]]);
 const next=setCatalogPrices(state,{scope:'individual',id:'00',price50:421,price100:799},products);
 assert.deepEqual(prices(next)[0],[421,799]);
});
test('el PDF omite probadores y otras presentaciones sin cambiar el catálogo',()=>{
 const p={name:'Prueba',brand:'Marca',category:'Dama',line:'Nicho',price50:459,price100:699};
 const list=[p,{...p,name:'Probador 5 ml'},{...p,size:5},{...p,name:'Mini 15 ml'}];
 assert.deepEqual(catalogPrintPages(list).flatMap(page=>page.rows.map(r=>r.product)),[p]);
 assert.equal(list.length,4);
});
test('bimestre calendario por unidades activas, sin regalos, devoluciones ni promocionales',()=>{
 const note={date:'2026-11-01',items:[{name:'A',size:50,qty:2},{name:'B',size:100,qty:3},{name:'C',size:5,qty:1},{name:'P',size:50,qty:99,category:'Material promocional'}]};
 const result=bimonthlySales([note,{...note,date:'2026-12-03'},{...note,date:'2026-10-31'},{...note,date:'2026-12-30'},{...note,status:'cancelled'},{...note,status:'returned'},{...note,paymentType:'gift'}],'2026-12-15');
 assert.deepEqual(result,{start:'2026-11-01',end:'2026-12-31',total:12,sizes:{5:2,50:4,100:6},best:[{name:'B',size:100,qty:6},{name:'A',size:50,qty:4},{name:'C',size:5,qty:2}]});
 assert.equal(bimonthlySales([],'2024-01-31').end,'2024-02-29');
});
import {bottleLevels} from './bottle-levels.js';
test('niveles de frascos por capacidad sin inventar equivalencias',()=>{
 for(const [stock,expected] of [[0,[0]],[125,[.5]],[250,[1]],[375,[1,.5]],[500,[1,1]]]){
  assert.deepEqual(bottleLevels({kind:'Esencia',stock}).map(b=>b.level),expected);
 }
 assert.deepEqual(bottleLevels({kind:'Fijador',stock:100}),[]);
 assert.deepEqual(bottleLevels({kind:'Esencia',stock:300,secondBottle:{capacity:100,stock:50}}),[{level:1,count:1},{level:.5,count:1}]);
 assert.deepEqual(bottleLevels({id:'alcohol',stock:42000}),[{level:1,count:10},{level:.5,count:1}]);
});
