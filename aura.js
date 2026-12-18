import {salesAccounts,salesNoteStatus} from './sales.js?v=100';
import {isMaterialLow,batchProgress} from './inventory.js?v=100';
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cash=cents=>new Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN',maximumFractionDigits:2}).format(cents/100);
export const workspaceAreas=[
 {id:'inventory',name:'Inventario',items:[['materials','Materias primas','Esencias, bases, frascos y existencias.'],['ready','Perfumes disponibles','Perfumes terminados de 50 y 100 ml.'],['print-stock','Stock de tiras y etiquetas','Conteos y movimientos de material impreso.']]},
 {id:'production',name:'Producción',items:[['batches','Lotes y pedidos','Prepara pedidos y registra tus avances.']]},
 {id:'sales',name:'Ventas',items:[['sales-new','Nueva venta','Crear una nota de venta.'],['sales','Notas de venta','Consulta notas, pagos y documentos guardados.'],['sales-report','Reporte de ventas','Ingresos, meses y perfumes más vendidos.'],['customers','Lista de clientes','Datos y pedidos de tus clientes.']]},
 {id:'purchases',name:'Compras',items:[['material-report','Qué comprar','Agotadas y próximas a agotarse.'],['quote-comparator','Comparar precios','Comprueba tu solicitud y el proveedor.']]},
 {id:'design',name:'Diseño',items:[['strip-designer','Diseñar tiras','Crea diseños y regalos personalizados.']]},
 {id:'print',name:'Imprimir',items:[['labels','Imprimir etiquetas','Selecciona perfumes y prepara tus pliegos.'],['strips','Imprimir tiras','Abre la biblioteca y prepara tu PDF.']]},
 {id:'catalog',name:'Catálogo',items:[['catalog','Catálogo y guía olfativa','Consulta perfumes, precios y notas olfativas.'],['catalog-editor','Editar o descargar catálogo','Altas, bajas, precios y catálogo oficial PDF.']]}
];
const commands=[['quote','Solicitar cotización'],['theme','Cambiar diseño'],['welcome','Probar bienvenida'],['effects','Animaciones'],['export','Exportar respaldo'],['import','Importar respaldo']];
const moreAreas=['purchases','catalog','design','print'];
const iconPaths={'print-stock':'<path d="M4 4h16v16H4zM4 10h16M10 10v10"/>','sales-new':'<path d="M6 3h12v18H6zM9 8h6M12 5v6M9 15h6"/>','label-designer':'<path d="M3 4h8l10 10-7 7L3 10V4Z"/><path d="m7 10 3-3"/>','catalog-editor':'<path d="M4 3h12v18H4zM11 13l7-7 3 3-7 7h-3v-3Z"/>','sales-report':'<path d="M4 19V5m0 14h16M8 15v-4m5 4V7m5 8v-6"/>',materials:'<path d="M9 3h6m-5 0v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3M8 14h8"/>',ready:'<path d="m4 7 8-4 8 4v10l-8 4-8-4V7Zm0 0 8 4 8-4M12 11v10"/>',batches:'<rect x="4" y="5" width="16" height="16" rx="3"/><path d="M9 5V3h6v2M8 11h8M8 15h5"/>','material-report':'<circle cx="12" cy="12" r="8"/><path d="M12 7v6m0 3v1"/>',sales:'<path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3ZM9 8h6m-6 4h6"/>',customers:'<circle cx="10" cy="8" r="3"/><path d="M4 21v-2a6 6 0 0 1 12 0v2m2-16a3 3 0 0 1 0 6m2 5 1 5"/>',catalog:'<path d="M3 4h6a3 3 0 0 1 3 3v14a5 5 0 0 0-4-2H3V4Zm18 0h-6a3 3 0 0 0-3 3v14a5 5 0 0 1 4-2h5V4Z"/>',labels:'<path d="M3 4h8l10 10-7 7L3 10V4Z"/><circle cx="7" cy="8" r="1"/>',strips:'<rect x="4" y="3" width="6" height="18" rx="2"/><rect x="14" y="3" width="6" height="18" rx="2"/><path d="M4 8h6m4 0h6"/>','strip-designer':'<path d="m4 16 12-12 4 4L8 20H4v-4Zm9-9 4 4"/>','quote-comparator':'<rect x="3" y="4" width="8" height="16" rx="2"/><rect x="13" y="4" width="8" height="16" rx="2"/><path d="M6 8h2m8 0h2M6 12h2m8 0h2"/>',scanner:'<path d="M8 3H3v5m13-5h5v5M3 16v5h5m8 0h5v-5M6 12h12"/>',dictation:'<rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3"/>'};
const liquidIcon=route=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${iconPaths[route]||iconPaths.dictation}</svg>`;
export function navigationAreaForView(view,{salesEditor=false,salesEditing=false}={}){
 if(view==='area-more')return 'more';
 if(view==='overview')return 'home';
 if(view.startsWith('area-'))return workspaceAreas.some(area=>area.id===view.slice(5))?view.slice(5):null;
 if(['dictation','stock-dictation','scanner'].includes(view))return 'inventory';
 if(view==='catalog-pdf')return 'catalog';
 if(['cloud','history'].includes(view))return 'more';
 const target=view==='sales'&&salesEditor&&!salesEditing?'sales-new':view;
 return workspaceAreas.find(area=>area.items.some(([route])=>route===target))?.id??null;
}
function moreHtml(){
 const link=([route,label])=>`<button class="secondary" data-view="${route}">${esc(label)}</button>`;
 const command=([route,label])=>`<button class="secondary" data-aura-command="${route}">${esc(label)}</button>`;
 const section=(name,buttons)=>`<section class="card"><h2>${name}</h2>${buttons}</section>`;
 return `<div class="page-title"><h1>Más</h1></div><div class="more-grid">
 ${moreAreas.map(id=>{
  const area=workspaceAreas.find(a=>a.id===id);
  return section(area.name,area.items.map(link).join('')+(id==='purchases'?command(commands[0]):''));
 }).join('')}
 ${section('Cuenta y preferencias',link(['cloud','Configuración y sesión'])+commands.slice(1,4).map(command).join(''))}
 ${section('Historial y respaldos',link(['history','Movimientos'])+commands.slice(4).map(command).join(''))}
 </div>`;
}
export function workspaceAreaHtml(id){if(id==='more')return moreHtml();const area=workspaceAreas.find(area=>area.id===id);if(!area)return '';return `<div class="page-title"><div><div class="eyeline">ALMA MÍA · TU ESPACIO</div><h1>${esc(area.name)}</h1></div></div><div class="workspace-area-grid">${area.items.map(([route,label,description],index)=>`<button type="button" class="card workspace-area-action" data-view="${route}"><span class="workspace-area-icon workspace-area-color-${index%3}">${liquidIcon(route)}</span><strong>${esc(label)}</strong><small>${esc(description)}</small><span class="workspace-area-next" aria-hidden="true">↗</span></button>`).join('')}</div>`;}
export function bimonthlySales(notes,today){
 const year=Number(today.slice(0,4)),first=Math.floor((Number(today.slice(5,7))-1)/2)*2;
 const start=new Date(Date.UTC(year,first,1)).toISOString().slice(0,10);
 const end=new Date(Date.UTC(year,first+2,0)).toISOString().slice(0,10);
 const sizes={50:0,100:0},ranking=new Map();
 let total=0;
 for(const note of notes??[]){
  if(salesNoteStatus(note)!=='active'||note.paymentType==='gift'||!note.date||note.date<start||note.date>today)continue;
  for(const item of note.items??[]){
   const {size,qty,name}=item;
   if(!size||qty<=0||item.category==='Material promocional')continue;
   total+=qty;sizes[size]=(sizes[size]??0)+qty;
   const id=JSON.stringify([item.productId||name.trim().toLowerCase(),size]);
   const row=ranking.get(id)??{name,size,qty:0};
   row.qty+=qty;ranking.set(id,row);
  }
 }
 const best=[...ranking.values()].sort((a,b)=>b.qty-a.qty||a.name.localeCompare(b.name,'es')||a.size-b.size).slice(0,3);
 return {start,end,total,sizes,best};
}
function bottleSummary({start,end,total,sizes,best}){
 const date=value=>value.split('-').reverse().join('/');
 return `<section class="card bottle-summary">
  <div><small>Bimestre · ${date(start)} – ${date(end)}</small>
  <h2>${total} envases vendidos</h2>
  ${Object.entries(sizes).map(([size,qty])=>`<span>${size} ml · <strong>${qty}</strong></span>`).join('')}</div>
  <div><strong>Más vendidos por unidades</strong>
  ${best.length?`<ol>${best.map(row=>`<li>${esc(row.name)} · ${row.size} ml <b>× ${row.qty}</b></li>`).join('')}</ol>`:'<p>Aún no hay ventas en este bimestre.</p>'}</div>
 </section>`;
}
export function auraOverviewData(state,catalog,{now=new Date()}={}){
 const parts=Object.fromEntries(new Intl.DateTimeFormat('en',{timeZone:'America/Guatemala',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now).filter(p=>p.type!=='literal').map(p=>[p.type,p.value])),today=parts.year+'-'+parts.month+'-'+parts.day,end=Date.parse(today+'T12:00:00Z'),month=today.slice(0,7),weeks=Array(8).fill(0);
 let todayCents=0,monthCents=0;
 for(const note of state.salesNotes??[]){if(note.status==='cancelled'||note.paymentType==='gift')continue;const date=Date.parse(note.date+'T12:00:00Z');if(!Number.isFinite(date)||date>end)continue;const cents=note.totals?.totalCents??0;if(note.date===today)todayCents+=cents;if(note.date.startsWith(month))monthCents+=cents;const age=Math.floor((end-date)/86400000);if(age>=0&&age<56)weeks[7-Math.floor(age/7)]+=cents;}
 const activeIds=new Set(catalog.filter(p=>!p.discontinued).map(p=>p.id)),materials=state.materials.filter(m=>!m.discontinued&&(m.kind!=='Esencia'||activeIds.has(m.id.slice(4)))),essences=materials.filter(m=>m.kind==='Esencia'),missing=essences.filter(m=>m.stock===0).length,low=essences.filter(isMaterialLow).length,batches=(state.batches??[]).filter(b=>b.status!=='cancelled'),pending=batches.reduce((n,b)=>n+batchProgress(b).pending,0),ready=Object.entries(state.ready).filter(([key])=>activeIds.has(key.split('-')[0])).reduce((n,[,qty])=>n+qty,0);
 return {today,todayCents,monthCents,weeks,ready,pending,missing,low,replenish:materials.filter(m=>m.stock===0||isMaterialLow(m)).length,batches};
}
export function auraOverviewHtml(state,catalog,actor){
 const data=auraOverviewData(state,catalog),max=Math.max(10000,...data.weeks),points=data.weeks.map((value,i)=>[45+i*79,180-value/max*145]),path=points.map(([x,y],i)=>(i?'L':'M')+x+','+y).join(' '),chart=`<svg viewBox="0 0 640 220" role="img" aria-label="Ventas registradas en las últimas ocho semanas: ${data.weeks.map(cash).join(', ')}"><defs><linearGradient id="aura-chart-fill" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#76e0e1" stop-opacity=".2"/><stop offset="1" stop-color="#76e0e1" stop-opacity="0"/></linearGradient></defs>${[0,1,2,3].map(i=>`<line x1="45" y1="${35+i*48}" x2="610" y2="${35+i*48}" stroke="#e8edf6"/><text x="0" y="${39+i*48}" font-size="10" fill="#64748b">${cash(Math.round(max*(1-i/3)))}</text>`).join('')}<path d="${path} L598,182 L45,182 Z" fill="url(#aura-chart-fill)"/><path d="${path}" fill="none" stroke="#62e6d6" stroke-width="2.5"/>${points.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="3.2" fill="white" stroke="#62e6d6" stroke-width="2"><title>Semana ${i+1}: ${cash(data.weeks[i])}</title></circle><text x="${x}" y="208" text-anchor="middle" font-size="10" fill="#64748b">Sem ${i+1}</text>`).join('')}</svg>`;
 const balance=salesAccounts(state.salesNotes).receivableCents;
 const metrics=[
  ['sales-report','Ventas de hoy',cash(data.todayCents)],
  ['ready','Perfumes disponibles',data.ready],
  ['batches','Frascos por preparar',data.pending],
  ['sales','Por cobrar',cash(balance)]
 ];
 const summary=bottleSummary(bimonthlySales(state.salesNotes,data.today));
 return `<div class="legacy-summary"><button class="secondary" data-download-catalog>Descargar catálogo</button>${summary}</div><section class="aura-home aura-only">
 <div class="aura-greeting liquid-surface">
  <h1>Hola, ${esc(actor||'bienvenido')}</h1>
  <div class="home-buttons"><button class="primary" data-view="sales-new">+ Nueva venta</button><button class="secondary" data-action="produce">+ Nuevo lote</button><button class="secondary" id="download-catalog" style="grid-column:1/-1">Descargar catálogo</button></div>
 </div>
 <div class="aura-metrics" id="liquid-summary">${metrics.map(([view,label,value],i)=>`<button class="aura-metric" data-view="${view}"><span class="aura-metric-icon color-${i}">${liquidIcon(view)}</span><span>${label}<strong>${value}</strong></span></button>`).join('')}</div>
 ${summary}
 <div class="aura-insights">
 <section class="card aura-priorities"><h2>Inventario</h2>
 ${[['materials','Materias primas',data.missing+' esencias agotadas'],['material-report','Qué comprar',data.replenish+' insumos por reponer'],['print-stock','Tiras y etiquetas','Revisar existencias']].map(([route,name,info])=>`<button data-view="${route}"><span><strong>${name}</strong><small>${info}</small></span><span aria-hidden="true">›</span></button>`).join('')}
 </section>
 <section class="card aura-chart"><div class="section-head"><h2>Ventas registradas</h2><button class="text-button" data-view="sales-report">Ver reporte ↗</button></div><p>Últimas 8 semanas · MXN · Notas vigentes, sin obsequios</p>${chart}${data.weeks.every(n=>!n)?'<p class="aura-empty-chart">Aún no hay ventas registradas en este período.</p>':''}</section></div><section class="card aura-recent"><div class="section-head"><h2>Lotes y pedidos recientes</h2><button class="text-button" data-view="batches">Ver todos →</button></div><div class="table-wrap"><table><thead><tr><th>Lote</th><th>Destino</th><th>Avance</th><th>Estado</th><th></th></tr></thead><tbody>${data.batches.slice(0,5).map(b=>{const progress=batchProgress(b);return `<tr><td>AM-${String(b.number).padStart(4,'0')}</td><td>${esc(b.purpose.customerName||(b.purpose.type==='gift'?'Obsequio':b.purpose.type==='stock'?'Stock':'Pedido sin cliente'))}</td><td><progress max="${progress.total}" value="${progress.completed}" aria-label="${progress.completed} de ${progress.total} terminados"></progress> ${progress.completed}/${progress.total}</td><td><span class="badge">${progress.label}</span></td><td><button class="text-button" data-action="batch-edit" data-id="${esc(b.id)}">Ver detalle ›</button></td></tr>`;}).join('')||'<tr><td colspan="5">Tus lotes aparecerán aquí al iniciar una producción.</td></tr>'}</tbody></table></div></section><div class="aura-ribbon" aria-hidden="true"></div></section>`;
}
export function initAuraNavigation(){
 const root=document.documentElement,header=document.createElement('div');header.className='aura-header aura-only';
 const navigation=[['area-inventory','Inventario'],['batches','Producción'],['area-sales','Ventas'],['area-more','Más']];
 header.innerHTML=`<button class="aura-wordmark" data-view="overview"><span class="liquid-brand-mark" aria-hidden="true"></span><span>alma mía<small>WORKSPACE</small></span></button><button class="aura-menu-toggle secondary" type="button" aria-expanded="false" aria-controls="aura-navigation">Menú</button><nav id="aura-navigation" aria-label="Áreas principales"><button data-view="overview"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="m3 10 9-7 9 7v10H3V10Zm6 10v-7h6v7"/></svg>Inicio</button>${navigation.map(([route,label])=>`<button type="button" class="aura-area-button" data-view="${route}">${label}</button>`).join('')}</nav><button class="aura-search secondary" data-aura-command="search" aria-label="Buscar sección o herramienta"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="10" cy="10" r="6"/><path d="m15 15 5 5"/></svg><span>Buscar herramienta</span></button><button type="button" class="aura-theme-toggle secondary" data-aura-command="appearance" aria-label="Cambiar a tema claro">☼</button><button class="aura-design secondary" data-aura-command="theme" aria-label="Cambiar diseño">◐</button>`;
 document.body.prepend(header);
 const close=()=>{header.querySelectorAll('details').forEach(d=>d.open=false);header.classList.remove('aura-menu-open');header.querySelector('.aura-menu-toggle').setAttribute('aria-expanded','false');};
 document.addEventListener('click',event=>{
  if(!header.contains(event.target)&&!event.target.closest('.more-grid [data-aura-command]'))return;
  const toggle=event.target.closest('.aura-menu-toggle');if(toggle){const open=header.classList.toggle('aura-menu-open');toggle.setAttribute('aria-expanded',String(open));return;}const summary=event.target.closest('summary');if(summary){header.querySelectorAll('details').forEach(d=>{if(d!==summary.parentElement)d.open=false;});return;}const button=event.target.closest('button');if(!button)return;const command=button.dataset.auraCommand;if(command){if(command==='appearance'){const next=root.dataset.colorTheme==='dark'?'light':'dark';document.querySelector('#design-picker [data-color-theme="'+next+'"]')?.click();}else if(command==='quote'){const trigger=document.createElement('button');trigger.dataset.view='material-report';trigger.hidden=true;document.body.append(trigger);trigger.click();trigger.remove();document.querySelector('[data-material-report-mode="quote"]')?.click();}else document.querySelector(({theme:'#design-toggle',welcome:'#welcome-preview-setting',export:'#export',import:'#import input',effects:'#effects-toggle',search:'#quick-open'})[command])?.click();}if(button.dataset.view||command)close();});
 document.addEventListener('click',event=>{if(!header.contains(event.target))close();});document.addEventListener('keydown',event=>{if(event.key==='Escape'){const open=header.querySelector('details[open]');close();open?.querySelector('summary')?.focus();}});
 function syncAppearance(){const effects=document.querySelector('[data-aura-command=effects]');if(effects){const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;effects.textContent=reduced?'Animaciones: movimiento reducido':root.dataset.effects==='on'?'Animaciones: activadas':'Animaciones: desactivadas';effects.disabled=reduced;effects.setAttribute('aria-pressed',String(root.dataset.effects==='on'));effects.title=reduced?'Tu dispositivo tiene activado reducir movimiento.':'Activar o desactivar las animaciones de la app';}const button=header.querySelector('.aura-theme-toggle'),dark=root.dataset.colorTheme==='dark';button.textContent=dark?'☼':'☾';button.setAttribute('aria-label',dark?'Cambiar a tema claro':'Cambiar a tema oscuro');button.title=dark?'Tema claro':'Tema oscuro';button.setAttribute('aria-pressed',String(dark));}
 document.addEventListener('alma:effects-change',syncAppearance);document.addEventListener('alma:theme-change',syncAppearance);syncAppearance();
 let view='overview';
 function decorate(){
  syncAppearance();
  const content=document.querySelector('#content'),home=content.querySelector('.aura-home'),wrapper=content.querySelector('.aura-original-details');
  if(root.dataset.version==='4'&&home&&!wrapper){const details=document.createElement('details');details.className='aura-original-details';const summary=document.createElement('summary');summary.textContent='Ver cuentas, reportes y actividad';details.append(summary);for(const child of [...content.children])if(child!==home)details.append(child);content.append(details);}
  else if(root.dataset.version!=='4'&&wrapper){for(const child of [...wrapper.children])if(child.tagName!=='SUMMARY')wrapper.before(child);wrapper.remove();}
  const salesEditor=Boolean(content.querySelector('#sales-editor:not([hidden])')),salesEditing=content.querySelector('#sales-editor')?.dataset.mode==='edit',targetView=view==='sales'&&salesEditor&&!salesEditing?'sales-new':view,area=navigationAreaForView(view,{salesEditor,salesEditing});
  const nav=header.querySelector('#aura-navigation');
  nav.querySelectorAll('[data-view]').forEach(button=>{const current=button.dataset.view===targetView||button.dataset.view==='area-'+(moreAreas.includes(area)?'more':area);button.classList.toggle('active',Boolean(current));if(current)button.setAttribute('aria-current','page');else button.removeAttribute('aria-current');});

 }
 document.addEventListener('alma:sales-mode',()=>{if(view==='sales')decorate();});document.addEventListener('alma:render',event=>{view=event.detail.view;decorate();});document.addEventListener('alma:design-change',()=>{close();decorate();});
 decorate();
}
