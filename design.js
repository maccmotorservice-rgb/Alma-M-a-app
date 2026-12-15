/* Visual preferences are local to this browser and never touch inventory data. */
const root=document.documentElement;
const PORTAL_THEME_KEY='alma-mia-color-theme';
let portalTheme='dark';try{portalTheme=localStorage.getItem(PORTAL_THEME_KEY)==='light'?'light':'dark';}catch{}
root.dataset.colorTheme=portalTheme;
const icons={'quote-comparator':'<path d="M4 3h16v18H4V3ZM8 7h8M8 11h8M8 15h3M14 15h2M8 18h8"/>',overview:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',materials:'<path d="M9 3h6M10 3v6L4 19a1.3 1.3 0 0 0 1 2h14a1.3 1.3 0 0 0 1-2l-6-10V3M7 15h10"/>',dictation:'<rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3M8 22h8"/>',ready:'<path d="m3 7 9-4 9 4v10l-9 4-9-4V7Zm0 0 9 4 9-4M12 11v10M7.5 5l9 4"/>',batches:'<rect x="4" y="5" width="16" height="16" rx="2"/><path d="M9 5V3h6v2M8 10h8M8 14h5M8 18h3"/>',sales:'<path d="M6 3h12v19l-3-2-3 2-3-2-3 2V3ZM9 7h6M9 11h6M9 15h3"/>',customers:'<circle cx="9" cy="7" r="3"/><path d="M3 21v-3a6 6 0 0 1 12 0v3M17 4a3 3 0 0 1 0 6M21 21v-3a6 6 0 0 0-3-5"/>',catalog:'<path d="M3 4h6a3 3 0 0 1 3 3v14a4 4 0 0 0-4-2H3V4Zm18 0h-6a3 3 0 0 0-3 3v14a4 4 0 0 1 4-2h5V4Z"/>',labels:'<path d="M3 4h8l10 10-7 7L3 10V4Z"/><circle cx="7" cy="8" r="1"/>',strips:'<rect x="3" y="3" width="5" height="18" rx="1"/><rect x="10" y="3" width="5" height="18" rx="1"/><path d="M18 3h3v18h-3M4 8h3M11 8h3"/>','strip-designer':'<path d="M4 20h4L20 8l-4-4L4 16v4ZM14 6l4 4M15 19h6M18 16v6"/>',cloud:'<path d="M6 17a5 5 0 1 1 1-10 7 7 0 0 1 13 3 4 4 0 0 1-1 8h-3M9 16l3-3 3 3M12 13v9"/>',history:'<path d="M3 11a9 9 0 1 1 2 7M3 4v7h7M12 7v5l3 2"/>'};
const order={overview:1,materials:11,ready:12,'print-stock':13,batches:21,'sales-new':30.5,sales:31,'sales-report':32,customers:33,'material-report':41,'quote-comparator':42,'strip-designer':51,'label-designer':52,labels:61,strips:62,catalog:71,'catalog-editor':72,history:81,cloud:82};
const nav=document.querySelector('aside nav');
for(const button of nav.querySelectorAll('button')){
 const symbol=button.firstChild;if(symbol?.nodeType===Node.TEXT_NODE){const span=document.createElement('span');span.className='classic-symbol';span.textContent=symbol.textContent;symbol.replaceWith(span);}
 button.insertAdjacentHTML('afterbegin',`<svg class="nav-icon modern-only" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${icons[button.dataset.view]??icons.overview}</svg>`);
 button.style.setProperty('--nav-order',order[button.dataset.view]);
}
for(const [position,label]of [[0,'Inicio'],[10,'Inventario'],[20,'Producción'],[30,'Ventas'],[40,'Compras'],[50,'Diseño'],[60,'Imprimir'],[70,'Catálogo'],[80,'Más']]){const group=document.createElement('div');group.className='nav-group modern-only';group.style.order=position;group.textContent=label;nav.append(group);}
const toggle=document.querySelector('#design-toggle'),menu=document.querySelector('#navigation-toggle'),aside=document.querySelector('aside');
const versionPicker=document.createElement('dialog');versionPicker.id='design-picker';versionPicker.setAttribute('aria-labelledby','design-picker-title');
versionPicker.innerHTML=`<div class="modal-top"><div><span class="design-kicker">PREFERENCIAS DE DISEÑO</span><h2 id="design-picker-title">Diseño de la aplicación</h2></div><button type="button" id="design-picker-close" aria-label="Cerrar selector de diseño">×</button></div><p class="design-explanation">Cuatro diseños, la misma información. Cambia cuando quieras; tu elección se guarda en este navegador.</p><div class="design-versions">${[['1','Original','El diseño clásico de Alma Mía.'],['2','Studio','Diseño anterior del panel interno.'],['3','Éter','Centro de control con accesos directos.'],['4','Liquid','Claro u oscuro, accesos grandes y acabados liquid.']].map(([version,name,description])=>`<button type="button" data-design-version="${version}" aria-pressed="false"><span class="design-mini design-mini-${version}" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span class="design-version-number">VERSIÓN ${version}</span><strong>${name}</strong><span class="design-version-desc">${description}</span><span class="design-version-state">Elegir diseño <span aria-hidden="true">↗</span></span></button>`).join('')}</div><div class="design-preferences" id="design-preferences"><section id="portal-theme-preference" aria-labelledby="portal-theme-title"><h3 id="portal-theme-title">Tema del portal</h3><p>Mantén el mismo diseño con la apariencia que prefieras.</p><div class="portal-theme-options" role="group" aria-label="Tema del portal"><button type="button" data-color-theme="dark" aria-pressed="false"><span aria-hidden="true">◐</span> Oscuro</button><button type="button" data-color-theme="light" aria-pressed="false"><span aria-hidden="true">☼</span> Claro</button></div></section><p>El cambio de diseño conserva tu inventario, ventas, clientes y conexión.</p></div>`;
document.body.append(versionPicker);
function updatePortalTheme({announce=false}={}){
 root.dataset.colorTheme=portalTheme;
 versionPicker.querySelector('#portal-theme-preference').hidden=!['3','4'].includes(root.dataset.version);
 versionPicker.querySelectorAll('[data-color-theme]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.colorTheme===portalTheme)));
 document.querySelector('meta[name=theme-color]').content=root.dataset.version==='4'?(portalTheme==='light'?'#eff3f9':'#090c13'):root.dataset.version==='3'?(portalTheme==='light'?'#f5f8fb':'#090d16'):root.dataset.version==='2'?'#191f33':'#f6f5f2';
 if(announce)document.dispatchEvent(new CustomEvent('alma:theme-change',{detail:{theme:portalTheme}}));
}
versionPicker.addEventListener('click',event=>{
 const button=event.target.closest('[data-color-theme]');if(!button)return;
 portalTheme=button.dataset.colorTheme==='light'?'light':'dark';
 try{localStorage.setItem(PORTAL_THEME_KEY,portalTheme);}catch{}
 updatePortalTheme({announce:true});
});
window.addEventListener('storage',event=>{if(event.key!==PORTAL_THEME_KEY)return;portalTheme=event.newValue==='light'?'light':'dark';updatePortalTheme({announce:true});});
function closeVersionPicker(){versionPicker.close();toggle.focus({preventScroll:true});}
function update(){const version=['1','2','3','4'].includes(root.dataset.version)?root.dataset.version:'4',modern=version!=='1';root.dataset.version=version;root.dataset.design=modern?'modern':'classic';toggle.textContent=version==='4'?'Diseño · Liquid':'Diseño · Versión '+version;toggle.setAttribute('aria-label','Cambiar diseño, versión '+version+' actual');toggle.setAttribute('aria-haspopup','dialog');updatePortalTheme();if(!modern)closeMenu();versionPicker.querySelectorAll('[data-design-version]').forEach(button=>{const active=button.dataset.designVersion===version;button.setAttribute('aria-pressed',String(active));button.querySelector('.design-version-state').textContent=active?'Diseño actual':'Elegir diseño ↗';});updateEffects();document.dispatchEvent(new CustomEvent('alma:design-change',{detail:{version}}));}
function closeMenu(){aside.removeAttribute('data-menu-open');menu.setAttribute('aria-expanded','false');menu.textContent='Menú';document.documentElement.removeAttribute('data-nav-category');}
toggle.addEventListener('click',()=>{if(document.body.classList.contains('access-locked')||document.querySelector('dialog[open]'))return;versionPicker.showModal();versionPicker.querySelector(`[data-design-version="${root.dataset.version}"]`).focus();});
versionPicker.querySelector('#design-picker-close').onclick=closeVersionPicker;
versionPicker.addEventListener('cancel',event=>{event.preventDefault();closeVersionPicker();});
versionPicker.addEventListener('click',event=>{const button=event.target.closest('[data-design-version]');if(!button)return;root.dataset.version=button.dataset.designVersion;try{localStorage.setItem('alma-mia-design-version',root.dataset.version);localStorage.setItem('alma-mia-design',root.dataset.version==='1'?'classic':'modern');}catch{}closeMenu();update();closeVersionPicker();});
menu.addEventListener('click',()=>{root.removeAttribute('data-nav-category');const open=menu.getAttribute('aria-expanded')!=='true';aside.toggleAttribute('data-menu-open',open);menu.setAttribute('aria-expanded',String(open));menu.textContent=open?'Cerrar menú':'Menú';});
nav.addEventListener('click',e=>{if(e.target.closest('button'))closeMenu();});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&aside.hasAttribute('data-menu-open')){closeMenu();menu.focus();}});
document.addEventListener('click',e=>{if(aside.hasAttribute('data-menu-open')&&!aside.contains(e.target))closeMenu();});
const syncActive=()=>nav.querySelectorAll('[data-view]').forEach(button=>button.classList.contains('active')?button.setAttribute('aria-current','page'):button.removeAttribute('aria-current'));
new MutationObserver(syncActive).observe(nav,{attributes:true,attributeFilter:['class'],subtree:true});syncActive();

// Motion remains a browser preference; the OS reduced-motion setting takes priority.
const effectsToggle=document.querySelector('#effects-toggle');
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
let effectsEnabled=true;try{
 effectsEnabled=localStorage.getItem('alma-mia-effects')!=='off';
 // This release explicitly enables the dashboard motion requested by the owner.
 // Later choices remain persistent; OS reduced motion still takes priority.
 if(localStorage.getItem('alma-mia-dashboard-motion-v96')!=='1'){
  const previous=effectsEnabled?'on':'off';effectsEnabled=true;
  localStorage.setItem('alma-mia-effects-before-dashboard-motion',previous);
  localStorage.setItem('alma-mia-effects','on');localStorage.setItem('alma-mia-dashboard-motion-v96','1');
 }
}catch{}
const runningAnimations=new Set();let pointerFrame=0;
function effectsActive(){return root.dataset.design==='modern'&&effectsEnabled&&!reducedMotion.matches;}
function updateEffects(){
 root.dataset.effects=effectsActive()?'on':'off';
 effectsToggle.disabled=reducedMotion.matches;
 effectsToggle.setAttribute('aria-pressed',String(effectsEnabled&&!reducedMotion.matches));
 effectsToggle.textContent=reducedMotion.matches?'Efectos: movimiento reducido':effectsEnabled?'Efectos visuales: activados':'Efectos visuales: desactivados';
 effectsToggle.title=reducedMotion.matches?'Tu dispositivo tiene activada la preferencia de reducir movimiento.':'Activar o desactivar los efectos visuales de este navegador';
 if(!effectsActive()){for(const animation of runningAnimations)animation.cancel();runningAnimations.clear();}
 document.dispatchEvent(new CustomEvent('alma:effects-change'));
}
function animateElement(element,frames,options){if(!effectsActive()||!element?.animate||document.body.classList.contains('access-locked'))return;const animation=element.animate(frames,options);runningAnimations.add(animation);const clean=()=>runningAnimations.delete(animation);animation.addEventListener('finish',clean,{once:true});animation.addEventListener('cancel',clean,{once:true});}
// Short feedback animations share the existing effects/reduced-motion lifecycle.
document.addEventListener('pointerdown',event=>{
 if(!effectsActive()||event.button!==0||!(event.target instanceof Element))return;
 const target=event.target.closest('#content button,#aura-navigation button,dialog button,.label-option');
 if(!target||target.matches(':disabled,.friendly-search-clear')||!target.getBoundingClientRect().width)return;
 const transform=getComputedStyle(target).transform,base=transform==='none'?'':transform;
 animateElement(target,[{transform:base+' scale(1)'},{transform:base+' scale(.975)',offset:.4},{transform:base+' scale(1)'}],{duration:190,easing:'ease-out'});
},{capture:true});
document.addEventListener('change',event=>{
 if(!effectsActive()||!(event.target instanceof Element))return;
 const control=event.target;if(!control.matches('#content select,dialog select,#content input[type=checkbox],dialog input[type=checkbox]'))return;
 const key=control.dataset.friendlyKey,id=control.id;requestAnimationFrame(()=>{const current=key?[...document.querySelectorAll('[data-friendly-key]')].find(el=>el.dataset.friendlyKey===key):id?document.getElementById(id):control;if(!current?.isConnected)return;const target=current.closest('.label-option,.sales-size-option,.field')||current;const shadow=getComputedStyle(target).boxShadow;animateElement(target,[{boxShadow:shadow},{boxShadow:'0 0 0 3px rgba(165,135,224,.48)',offset:.35},{boxShadow:shadow}],{duration:360,easing:'ease-out'});});
},{capture:true});
effectsToggle.addEventListener('click',()=>{effectsEnabled=!effectsEnabled;try{localStorage.setItem('alma-mia-effects',effectsEnabled?'on':'off');}catch{}updateEffects();});
reducedMotion.addEventListener('change',updateEffects);updateEffects();
document.addEventListener('alma:view-change',()=>{
 for(const animation of runningAnimations)animation.cancel();runningAnimations.clear();
 const content=document.querySelector('#content');
 const cards=[...content.querySelectorAll('.workspace-area-action,.aura-metric,.liquid-action,.finished-stock-card,.catalog-editor-action')].slice(0,12);
 if(root.dataset.version==='4'&&cards.length){for(const [index,card] of cards.entries()){const transform=getComputedStyle(card).transform,base=transform==='none'?'':transform;animateElement(card,[{transform:base+' translateY(14px)'},{transform:base+' translateY(0)'}],{duration:360,delay:Math.min(index*28,140),fill:'backwards',easing:'cubic-bezier(.16,1,.3,1)'});}}
 else animateElement(content,[{transform:'translateY(7px)'},{transform:'translateY(0)'}],{duration:230,easing:'cubic-bezier(.2,.7,.2,1)'});
});
nav.addEventListener('pointermove',event=>{if(!effectsActive()||event.pointerType!=='mouse')return;const button=event.target.closest('button');if(!button)return;cancelAnimationFrame(pointerFrame);pointerFrame=requestAnimationFrame(()=>{if(!effectsActive())return;const box=button.getBoundingClientRect();button.style.setProperty('--pointer-x',`${event.clientX-box.left}px`);button.style.setProperty('--pointer-y',`${event.clientY-box.top}px`);});});
nav.addEventListener('pointerleave',()=>{cancelAnimationFrame(pointerFrame);});
for(const dialog of document.querySelectorAll('dialog'))new MutationObserver(()=>{if(dialog.open)animateElement(dialog,[{opacity:.65,transform:'translateY(9px) scale(.99)'},{opacity:1,transform:'translateY(0) scale(1)'}],{duration:180,easing:'ease-out'});}).observe(dialog,{attributes:true,attributeFilter:['open']});
const toast=document.querySelector('#toast');new MutationObserver(()=>{if(toast.style.display==='block')animateElement(toast,[{opacity:.2,translate:'0 8px'},{opacity:1,translate:'0 0'}],{duration:180,easing:'ease-out'});}).observe(toast,{childList:true,characterData:true,subtree:true,attributes:true,attributeFilter:['style','data-kind']});
const busyObserver=new MutationObserver(()=>{for(const button of document.querySelectorAll('#content button,dialog button')){const busy=button.disabled&&/^(Generando|Procesando|Guardando|Leyendo|Importando|Cargando)(?:\s|[.…])/i.test(button.textContent.trim());if(busy)button.setAttribute('aria-busy','true');else if(button.hasAttribute('aria-busy'))button.removeAttribute('aria-busy');}});for(const region of document.querySelectorAll('main,dialog'))busyObserver.observe(region,{childList:true,subtree:true,attributes:true,attributeFilter:['disabled']});

update();

// Shared navigation and guidance. These controls never write business data.
const escapeUi=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const workspaceHints={
 'print-stock':['Tiras y etiquetas','Registra unidades físicas de 50 y 100 ml y sus movimientos.'],
 'sales-new':['Nueva venta','Selecciona perfumes y prepara una nota nueva.'],
 'label-designer':['Diseñar etiquetas','Pendiente de diseño; las etiquetas actuales siguen disponibles para imprimir.'],
 'catalog-editor':['Editar o descargar catálogo','Administra perfumes y precios o comparte el catálogo oficial.'],
 overview:['Resumen operativo','Consulta existencias, producción, cuentas por cobrar e ingresos. Abre una tarjeta para ver el detalle.'],
 materials:['Controla tus insumos','Busca una esencia por nombre o inspiración. Actualiza sus frascos, revisa próximos a agotarse o registra un conteo por dictado.'],
 ready:['Gestiona el producto terminado','Filtra por presentación y categoría. En Gestionar puedes registrar una entrega o eliminar unidades con su motivo.'],
 batches:['Organiza la producción','Crea un lote o pedido, revisa la lista y confirma. Después abre Editar para registrar los perfumes terminados.'],
 sales:['Ventas y cobros, en orden','Busca una nota o genera una nueva. En cada tarjeta puedes consultar el PDF, registrar abonos y abrir las opciones de edición o cancelación.'],
 'sales-report':['Encuentra lo que mejor se vende','Elige el año y toca un mes para ver sus cifras. Combina categoría, tipo de ranking y Top 5, 10 o 20 para comparar perfumes.'],
 catalog:['Encuentra el perfume adecuado','Busca por nombre, inspiración o marca. Usa las categorías o abre Búsqueda avanzada para explorar aromas y descripciones.'],
 labels:['Generar pliego de etiquetas','Marca varios perfumes y revisa Tu selección antes de generar el PDF. Puedes quitar perfumes sin empezar de nuevo.'],
 strips:['Imprime tus tiras','Selecciona imágenes de la biblioteca compartida y ajusta las cantidades. Revisa el PDF con hasta tres tiras por tabloide. Para diseñar una nueva, abre Crear tiras.'],
 'strip-designer':['Crea una nueva tira','Elige el perfume, la presentación, los colores y el tamaño del texto. Descarga la imagen o guárdala en la biblioteca compartida para imprimirla después.'],
 customers:['Ten a tus clientes a la mano','Registra sus datos para seleccionarlos al preparar pedidos. Los cambios se comparten con la otra sesión.'],
 cloud:['Comprueba la sincronización','Aquí puedes revisar la conexión y la cuenta autenticada. Los cambios confirmados se comparten entre los dispositivos conectados.'],
 history:['Consulta quién hizo cada movimiento','Revisa las fechas, los usuarios y los motivos de los movimientos de inventario.'],
 dictation:['Dicta varios insumos de corrido','Di el nombre y la cantidad. Usa «Siguiente materia prima» para continuar; revisa la lista completa antes de confirmar.'],
 'stock-dictation':['Cuenta tus perfumes terminados','Dicta el perfume, la presentación y las unidades. Revisa la lista: al confirmar, reemplaza las existencias de esas presentaciones.'],
 scanner:['Escanea y verifica','Captura las etiquetas una por una. Revisa el perfume y la capacidad en la lista antes de confirmar el stock.'],
 'material-report':['Planea tu reposición','Consulta los insumos agotados y próximos a terminarse; descarga el reporte en PDF para preparar tus compras.']
};
const toolbar=document.createElement('section');toolbar.className='interaction-toolbar modern-only';toolbar.setAttribute('aria-label','Herramientas de navegación');
toolbar.innerHTML='<button type="button" id="quick-open" class="quick-open"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="10" cy="10" r="6"/><path d="m15 15 5 5"/></svg><span>Buscar sección o herramienta</span><kbd>Ctrl K</kbd></button><details id="workspace-help"><summary>Guía de esta pantalla</summary><div id="workspace-hint"></div></details>';
document.querySelector('#content').before(toolbar);
const palette=document.createElement('dialog');palette.id='quick-navigation';palette.setAttribute('aria-labelledby','quick-title');
palette.innerHTML='<div class="quick-heading"><h2 id="quick-title">¿Qué quieres hacer?</h2><button type="button" class="text-button" id="quick-close" aria-label="Cerrar búsqueda">×</button></div><label class="field" for="quick-search">Buscar sección o herramienta<input type="search" id="quick-search" placeholder="Ej. stock, nueva nota, dictar, reporte…" autocomplete="off" spellcheck="false" aria-controls="quick-results"></label><div id="quick-results"></div><p class="quick-keyboard">↑ ↓ para elegir · Enter para abrir · Esc para cerrar</p>';
document.body.append(palette);
const floatTools=document.createElement('div');floatTools.className='workspace-floating modern-only';floatTools.hidden=true;floatTools.innerHTML='<button type="button" id="jump-selection" class="secondary" hidden>Ver selección <span aria-hidden="true">↓</span></button><button type="button" id="back-top" class="secondary" aria-label="Volver al inicio de la pantalla">↑ <span>Arriba</span></button>';document.body.append(floatTools);
const quickEntries=[...nav.querySelectorAll('[data-view]')].filter(button=>button.dataset.view!=='label-designer').map(button=>({view:button.dataset.view,label:button.querySelector('span:not(.classic-symbol)').textContent,description:workspaceHints[button.dataset.view]?.[1]??'',words:button.dataset.view}));
quickEntries.push(...[
 ['dictation','Dictar materias primas','Prepara y revisa un conteo de insumos.',null,'voz inventario'],
 ['stock-dictation','Dictar producto terminado','Cuenta perfumes de 50 o 100 ml.',null,'voz stock inventario'],
 ['batches','Nuevo lote','Selecciona varios perfumes para un lote o pedido.','[data-action="produce"]','preparar'],
 ['scanner','Escanear etiquetas','Lee etiquetas con la cámara y revisa la lista.',null,'foto stock']
].map(([view,label,description,selector,words])=>({view,label,description,selector,words})));
const uiKey=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();let quickMatches=[],quickIndex=0,returnFocus=null,currentWorkspace='overview';
function renderQuick(){const query=uiKey(document.querySelector('#quick-search').value.trim());quickMatches=quickEntries.filter(item=>query.split(/\s+/).every(word=>uiKey([item.label,item.description,item.words].join(' ')).includes(word)));quickIndex=0;document.querySelector('#quick-results').innerHTML=quickMatches.length?quickMatches.map((item,index)=>`<button type="button" data-quick-index="${index}" ${index===0?'data-highlighted="true"':''}><span class="quick-result-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${icons[item.view]??icons.overview}</svg></span><span><strong>${escapeUi(item.label)}</strong><small>${escapeUi(item.description)}</small></span><span class="quick-enter" aria-hidden="true">↵</span></button>`).join(''):'<div class="quick-empty"><strong>No encontramos esa herramienta</strong><p>Prueba con «stock», «ventas», «dictado» o «etiquetas».</p></div>';}
function openQuick(){if(root.dataset.design==='classic')return;if(document.body.classList.contains('access-locked')||document.querySelector('dialog[open]'))return;returnFocus=document.activeElement;document.querySelector('#quick-search').value='';renderQuick();palette.showModal();animateElement(palette,[{opacity:.3,transform:'translateY(-10px) scale(.98)'},{opacity:1,transform:'translateY(0) scale(1)'}],{duration:190,easing:'ease-out'});document.querySelector('#quick-search').focus();}
function closeQuick(){palette.close();if(returnFocus?.isConnected)returnFocus.focus();}
function openEntry(index){const item=quickMatches[index];if(!item)return;closeQuick();const button=document.createElement('button');button.dataset.view=item.view;button.hidden=true;document.body.append(button);button.click();button.remove();if(item.selector){document.querySelector('#content '+item.selector)?.click();}else{window.scrollTo({top:0,behavior:effectsActive()?'smooth':'instant'});document.querySelector('#content h1')?.setAttribute('tabindex','-1');document.querySelector('#content h1')?.focus({preventScroll:true});}}
document.querySelector('#quick-open').onclick=openQuick;document.querySelector('#quick-close').onclick=closeQuick;document.querySelector('#quick-search').oninput=renderQuick;
document.querySelector('#quick-results').onclick=e=>{const button=e.target.closest('[data-quick-index]');if(button)openEntry(Number(button.dataset.quickIndex));};
palette.addEventListener('click',e=>{if(e.target===palette){const r=palette.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeQuick();}});
palette.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();closeQuick();return;}if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(!quickMatches.length)return;quickIndex=(quickIndex+(e.key==='ArrowDown'?1:-1)+quickMatches.length)%quickMatches.length;const buttons=palette.querySelectorAll('[data-quick-index]');buttons.forEach((b,i)=>b.toggleAttribute('data-highlighted',i===quickIndex));buttons[quickIndex].focus();buttons[quickIndex].scrollIntoView({block:'nearest'});}else if(e.key==='Enter'&&e.target.tagName==='INPUT'){e.preventDefault();openEntry(quickIndex);}});
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){if(root.dataset.design==='modern'&&!document.body.classList.contains('access-locked')){e.preventDefault();if(palette.open)closeQuick();else openQuick();}}});
function updateWorkspace(view){currentWorkspace=view;const [title,description]=workspaceHints[view]??['Trabaja con tu selección','Revisa tus datos y confirma cuando todo esté correcto.'];document.querySelector('#workspace-hint').innerHTML=`<strong>${escapeUi(title)}</strong><p>${escapeUi(description)}</p>`;document.querySelector('#workspace-help').open=false;updateFloating();}
const selectionTarget=()=>document.querySelector('dialog[open]')?null:document.querySelector(currentWorkspace==='sales'?'#sales-editor:not([hidden]) .sales-live-selection':currentWorkspace==='labels'?'.label-selection':currentWorkspace==='strips'?'.label-selection':'[data-no-selection]');
function updateFloating(){const selection=selectionTarget(),scrolled=window.scrollY>360;if(!document.querySelector('#sales-editor:not([hidden])'))document.querySelector('#jump-selection').textContent='Ver selección ↓';floatTools.hidden=document.body.classList.contains('access-locked')||Boolean(document.querySelector('dialog[open]'))||(!scrolled&&!selection);document.querySelector('#back-top').hidden=!scrolled;document.querySelector('#jump-selection').hidden=!selection;}
window.addEventListener('scroll',updateFloating,{passive:true});
document.querySelector('#back-top').onclick=()=>window.scrollTo({top:0,behavior:effectsActive()?'smooth':'instant'});
document.querySelector('#jump-selection').onclick=()=>{const selection=selectionTarget();selection?.scrollIntoView({behavior:effectsActive()?'smooth':'instant',block:'start'});const heading=selection?.querySelector('h2,h3');if(heading){heading.setAttribute('tabindex','-1');heading.focus({preventScroll:true});}animateElement(selection,[{boxShadow:'0 0 0 3px #74bda880'},{boxShadow:'0 0 0 0 transparent'}],{duration:650,easing:'ease-out'});};
document.addEventListener('alma:view-change',e=>{updateWorkspace(e.detail?.view??'overview');const children=[...document.querySelector('#content').children].filter(el=>!el.hidden&&el.getBoundingClientRect().top<innerHeight).slice(0,7);children.forEach((el,i)=>animateElement(el,[{opacity:.35,transform:'translateY(10px)'},{opacity:1,transform:'translateY(0)'}],{duration:240,delay:i*28,easing:'cubic-bezier(.2,.7,.2,1)'}));});
// A short selection pulse follows user input, never each realtime refresh.
document.addEventListener('change',e=>{if(!e.target.matches('input[type=checkbox],select'))return;requestAnimationFrame(()=>{updateFloating();const selected=document.querySelector('dialog[open] #selected-perfumes')??selectionTarget();if(selected)animateElement(selected,[{outline:'2px solid #78b6a880',outlineOffset:'2px'},{outline:'2px solid transparent',outlineOffset:'5px'}],{duration:350,easing:'ease-out'});});});
document.addEventListener('toggle',e=>{if(e.target.tagName!=='DETAILS'||!e.target.open)return;for(const child of [...e.target.children].filter(el=>el.tagName!=='SUMMARY').slice(0,4))animateElement(child,[{opacity:.2,transform:'translateY(-4px)'},{opacity:1,transform:'translateY(0)'}],{duration:190,easing:'ease-out'});},true);
document.addEventListener('click',e=>{const button=e.target.closest('button');if(!button)return;requestAnimationFrame(updateFloating);if(!effectsActive()||button.disabled||!button.matches('.primary,.group-tabs button,.inventory-metric,.sales-month-button,nav button'))return;animateElement(button,[{filter:'brightness(1.15)'},{filter:'brightness(1)'}],{duration:240,easing:'ease-out'});if(button.closest('.group-tabs'))requestAnimationFrame(()=>{const region=document.querySelector('.sales-ranking-list,.finished-stock-grid,.catalog-grid');if(region)animateElement(region,[{opacity:.5,transform:'translateY(4px)'},{opacity:1,transform:'translateY(0)'}],{duration:170,easing:'ease-out'});});});
new MutationObserver(()=>{if(document.body.classList.contains('access-locked')){palette.close();document.querySelector('#quick-search').value='';document.querySelector('#quick-results').replaceChildren();quickMatches=[];returnFocus=null;floatTools.hidden=true;}else updateFloating();}).observe(document.body,{attributes:true,attributeFilter:['class']});
for(const dialog of document.querySelectorAll('dialog'))new MutationObserver(updateFloating).observe(dialog,{attributes:true,attributeFilter:['open']});
updateWorkspace('overview');
