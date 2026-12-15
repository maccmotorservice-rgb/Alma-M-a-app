import {cloneData,randomId} from './clone-data.js?v=96';
import {resolveCancellationReason} from './cancellation.js?v=96';
import {validateEvidenceMetadata} from './evidence.js?v=96';
export const salesCategories=['Perfumes unisex - Nicho','Perfumes de dama - Nicho','Perfumes de caballero - Nicho','Perfumes de dama - Diseñador','Perfumes de caballero - Diseñador','Perfumes unisex - Diseñador','Material promocional','Testers / probadores'];
export const salesCategory=p=>`Perfumes ${p.category==='Dama'?'de dama':p.category==='Caballero'?'de caballero':'unisex'} - ${p.line}`;
export const salesMoney=cents=>new Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN',minimumFractionDigits:2,maximumFractionDigits:2}).format(cents/100);
export function salesTotals(items,discountPercent=0){
 if(!Number.isFinite(discountPercent)||discountPercent<0||discountPercent>30)throw Error('El descuento debe estar entre 0 % y 30 %.');
 if(!Array.isArray(items)||!items.length)throw Error('Agrega al menos un concepto a la nota.');
 let subtotalCents=0,pieces=0;for(const item of items){if(!Number.isSafeInteger(item.qty)||item.qty<1||!Number.isSafeInteger(item.unitCents)||item.unitCents<0||!Number.isSafeInteger(item.qty*item.unitCents))throw Error('Revisa las cantidades y precios de los conceptos.');subtotalCents+=item.qty*item.unitCents;pieces+=item.qty;}
 if(!Number.isSafeInteger(subtotalCents)||!Number.isSafeInteger(pieces))throw Error('El importe o la cantidad excede el límite permitido.');
 const discountCents=Math.round(subtotalCents*discountPercent/100);return {pieces,subtotalCents,discountCents,totalCents:subtotalCents-discountCents};
}
export function buildSalesNote(draft,{id=randomId(),createdAt=new Date().toISOString(),createdBy}={}){
 const customer=String(draft.customer??'').trim(),date=String(draft.date??'');if(customer.length>120)throw Error('El nombre del cliente admite un máximo de 120 caracteres.');
 if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isFinite(Date.parse(date+'T12:00:00Z'))||new Date(date+'T12:00:00Z').toISOString().slice(0,10)!==date)throw Error('Indica una fecha válida.');
 const items=(draft.items??[]).map(i=>({name:String(i.name??'').trim(),reference:String(i.reference??'').trim(),category:String(i.category??''),size:i.size===''||i.size===null?null:Number(i.size),qty:Number(i.qty),unitCents:draft.paymentType==='gift'?0:Math.round(Number(i.price)*100),...(i.productId?{productId:i.productId}:{})}));
 if(items.some(i=>i.productId!==undefined&&(typeof i.productId!=='string'||!/^\d{2,3}$/.test(i.productId))))throw Error('Identificador de perfume inválido.');
 if(items.some(i=>!i.name||i.name.length>160||i.reference.length>240||!salesCategories.includes(i.category)||![null,5,50,100].includes(i.size)))throw Error('Revisa el nombre, categoría y presentación de cada concepto.');
 if((draft.items??[]).some(i=>String(i.price).trim()===''||!Number.isFinite(Number(i.price))||Number(i.price)<0||String(i.qty).trim()===''))throw Error('Indica un precio y una cantidad válidos. El precio puede ser cero.');
 const discountPercent=draft.paymentType==='gift'?0:draft.discountEnabled?Number(draft.discountPercent):0,totals=salesTotals(items,discountPercent);
 if(!['Luis','Ximena'].includes(createdBy))throw Error('Inicia sesión o selecciona el usuario antes de guardar la nota.');
 const paymentType=draft.paymentType??'cash';if(!['cash','credit','gift'].includes(paymentType))throw Error('Selecciona Crédito, Contado u Obsequio.');return {id,customer,date,items,discountPercent,totals,createdAt,createdBy,paymentType,payments:[],...(draft.deliverFromStock===true?{deliverFromStock:true}:{}),...(draft.sourceBatch?{sourceBatch:cloneData(draft.sourceBatch)}:{})};
}
export function validateSalesNotes(notes){
 if(!Array.isArray(notes)||new Set(notes.map(n=>n?.id)).size!==notes.length)throw Error('Notas de venta inválidas en el respaldo.');
 for(const n of notes){if(!n||typeof n.id!=='string'||!n.id||!Number.isFinite(Date.parse(n.createdAt))||!Array.isArray(n.items))throw Error('Nota de venta inválida.');const checked=buildSalesNote({...n,discountEnabled:n.discountPercent!==0,items:n.items.map(i=>({...i,price:i.unitCents/100}))},n);if(!n.totals||Object.keys(checked.totals).some(key=>checked.totals[key]!==n.totals[key]))throw Error('Los importes de la nota de venta no coinciden.');if(!['active','cancelled'].includes(n.status??'active')||(n.revision!==undefined&&(!Number.isSafeInteger(n.revision)||n.revision<0)))throw Error('Estado de nota inválido.');for(const prefix of ['updated','cancelled'])if(n[prefix+'At']!==undefined&&(!Number.isFinite(Date.parse(n[prefix+'At']))||!['Luis','Ximena'].includes(n[prefix+'By'])))throw Error('Datos de seguimiento de nota inválidos.');if(n.status==='cancelled'&&(!n.cancelledAt||!n.cancelledBy))throw Error('Falta información de la cancelación.');if(n.cancellationReason!==undefined&&(typeof n.cancellationReason!=='string'||n.cancellationReason.length>240))throw Error('Motivo de cancelación inválido.');if(n.events!==undefined&&(!Array.isArray(n.events)||n.events.some(e=>!e||!['edited','cancelled','payment'].includes(e.type)||!Number.isFinite(Date.parse(e.at))||!['Luis','Ximena'].includes(e.by))))throw Error('Historial de nota inválido.');if(n.sourcePdf){validateEvidenceMetadata(n.sourcePdf);if(n.sourcePdf.type!=='application/pdf')throw Error('El original debe ser PDF.');}if(n.importSource&&(!/^[a-f0-9]{64}$/.test(n.importSource.sha256)||typeof n.importSource.filename!=='string'||n.importSource.filename.length>160))throw Error('Origen de importación inválido.');validateSalesPayments(n);validateSalesDelivery(n);if(n.sourceBatch&&(!n.sourceBatch.id||typeof n.sourceBatch.id!=='string'||!Number.isSafeInteger(n.sourceBatch.number)||n.sourceBatch.number<1||!['stock','customer','gift'].includes(n.sourceBatch.type)))throw Error('Origen de la nota inválido.');}
 return cloneData(notes);
}
export function salesGroups(note){return salesCategories.map(category=>({category,items:note.items.filter(i=>i.category===category)})).filter(g=>g.items.length).map(g=>({...g,pieces:g.items.reduce((s,i)=>s+i.qty,0),subtotalCents:g.items.reduce((s,i)=>s+i.qty*i.unitCents,0)}));}
export function salesDate(date){return new Date(date+'T12:00:00').toLocaleDateString('es-MX',{day:'numeric',month:'long',year:'numeric'});}
export function salesCapacity(note){const sizes=[...new Set(note.items.filter(i=>i.size).map(i=>i.size))].sort((a,b)=>a-b);return sizes.length?sizes.map(s=>s+' ml').join(' / '):'—';}
export function salesFilename(note){return `${note.status==='cancelled'?'CANCELADA-':''}Alma-Mia-${(note.customer||'Nota').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-zA-Z0-9]+/g,'-').slice(0,60)}-${note.date}-${note.id.slice(0,8)}.pdf`;}
export const salesNoteStatus=note=>note.status??'active';
function salesActor(actor){if(!['Luis','Ximena'].includes(actor))throw Error('Inicia sesión o selecciona el usuario antes de modificar la nota.');}
function existingSalesNote(state,id,expectedRevision){const note=(state.salesNotes??[]).find(n=>n.id===id);if(!note)throw Error('No se encontró la nota de venta.');if(salesNoteStatus(note)==='cancelled')throw Error('La nota está cancelada y no puede modificarse.');if((note.revision??0)!==expectedRevision)throw Error('La nota cambió en otra sesión. Ábrela de nuevo antes de editar o cancelar.');return note;}
export function editSalesNote(state,candidate,{actor,expectedRevision,catalog=[],at=new Date().toISOString()}){
 salesActor(actor);const original=existingSalesNote(state,candidate.id,expectedRevision);validateSalesNotes([candidate]);if(candidate.sourceBatch&&activeSalesNoteForBatch(state,candidate.sourceBatch.id,candidate.id))throw Error('Este lote o pedido ya tiene otra nota vigente. Cancela las notas duplicadas antes de editar.');if((original.payments??[]).length&&candidate.paymentType!=='credit')throw Error('Una nota con abonos debe conservar el tipo Crédito.');const note={...candidate,...(original.sourcePdf?{sourcePdf:cloneData(original.sourcePdf)}:{}),...(original.importSource?{importSource:cloneData(original.importSource)}:{}),payments:cloneData(original.payments??[]),id:original.id,createdAt:original.createdAt,createdBy:original.createdBy,status:'active',revision:(original.revision??0)+1,updatedAt:at,updatedBy:actor,events:[...(original.events??[]),{type:'edited',at,by:actor}]};validateSalesPayments(note);const delivery=applySalesDelivery(state,note,{actor,catalog,at,original});return {...delivery.state,salesNotes:state.salesNotes.map(n=>n.id===note.id?delivery.note:n)};
}
export function cancelSalesNote(state,id,{actor,expectedRevision,reason='',reasonCode='other',at=new Date().toISOString()}){
 salesActor(actor);const original=existingSalesNote(state,id,expectedRevision);reason=resolveCancellationReason(reasonCode,reason);const note={...original,status:'cancelled',revision:(original.revision??0)+1,cancelledAt:at,cancelledBy:actor,cancellationReason:reason.trim(),cancellationCode:reasonCode,events:[...(original.events??[]),{type:'cancelled',at,by:actor}]};return {...state,salesNotes:state.salesNotes.map(n=>n.id===id?note:n)};
}
export function salesPaymentSummary(note){
 const type=note.paymentType??null;if(type==='gift')return {type,paidCents:0,balanceCents:0,status:'gift',label:'Obsequio'};if(type===null)return {type:null,paidCents:0,balanceCents:note.totals.totalCents,status:'unrecorded',label:'Pago por definir'};
 const paidCents=type==='cash'?note.totals.totalCents:(note.payments??[]).reduce((sum,p)=>sum+p.amountCents,0),balanceCents=note.totals.totalCents-paidCents;return {type,paidCents,balanceCents,status:balanceCents===0?'paid':'pending',label:balanceCents===0?'Pagada':'Pendiente'};
}
function validPaymentDate(date){return typeof date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(date)&&Number.isFinite(Date.parse(date+'T12:00:00Z'))&&new Date(date+'T12:00:00Z').toISOString().slice(0,10)===date;}
export function validateSalesPayments(note){
 if(note.paymentType!==undefined&&!['cash','credit','gift'].includes(note.paymentType))throw Error('Tipo de pago inválido.');if(note.paymentType==='gift'&&(note.totals.totalCents!==0||note.discountPercent!==0||note.items.some(i=>i.unitCents!==0)))throw Error('Un obsequio no puede tener importes de venta.');const payments=note.payments??[];
 if(!Array.isArray(payments)||new Set(payments.map(p=>p?.id)).size!==payments.length||payments.some(p=>!p||typeof p.id!=='string'||!p.id||!Number.isSafeInteger(p.amountCents)||p.amountCents<=0||!validPaymentDate(p.date)||!Number.isFinite(Date.parse(p.recordedAt))||!['Luis','Ximena'].includes(p.recordedBy)))throw Error('Historial de abonos inválido.');
 for(const p of payments){if(p.method!==undefined&&!['cash','transfer'].includes(p.method))throw Error('Método de abono inválido.');if(p.reminder!==undefined&&(typeof p.reminder!=='string'||p.reminder.length>240))throw Error('Recordatorio de abono inválido.');if(p.method==='transfer')validateEvidenceMetadata(p.evidence);if(p.evidence)validateEvidenceMetadata(p.evidence);}
 if(payments.length&&note.paymentType!=='credit')throw Error('Los abonos solo corresponden a notas de crédito.');const paid=payments.reduce((sum,p)=>sum+p.amountCents,0);if(!Number.isSafeInteger(paid)||paid>note.totals.totalCents)throw Error('Los abonos no pueden superar el total de la nota.');
}
export function addSalesPayment(state,id,{actor,expectedRevision,amount,date,method='cash',evidence,reminder='',paymentId=randomId(),at=new Date().toISOString()}){
 salesActor(actor);if(!['cash','transfer'].includes(method))throw Error('Selecciona Efectivo o Transferencia.');if(typeof reminder!=='string'||reminder.trim().length>240)throw Error('El recordatorio admite un máximo de 240 caracteres.');if(method==='transfer')validateEvidenceMetadata(evidence);const original=existingSalesNote(state,id,expectedRevision);if(original.paymentType!=='credit')throw Error('Solo puedes registrar abonos en notas de crédito.');
 const value=String(amount).trim();if(!/^\d+(\.\d{1,2})?$/.test(value))throw Error('Indica un importe positivo con un máximo de dos decimales.');const amountCents=Math.round(Number(value)*100);if(!Number.isSafeInteger(amountCents)||amountCents<=0)throw Error('El abono debe ser mayor que cero.');const summary=salesPaymentSummary(original);if(amountCents>summary.balanceCents)throw Error('El abono supera el saldo pendiente de la nota.');if(!validPaymentDate(date))throw Error('Indica una fecha válida para el abono.');
 if((original.payments??[]).some(p=>p.id===paymentId))throw Error('Este abono ya está registrado.');const payment={id:paymentId,amountCents,date,recordedAt:at,recordedBy:actor,method,reminder:reminder.trim(),...(method==='transfer'?{evidence:cloneData(evidence)}:{})},note={...original,payments:[...(original.payments??[]),payment],revision:(original.revision??0)+1,events:[...(original.events??[]),{type:'payment',at,by:actor}]};validateSalesPayments(note);return {...state,salesNotes:state.salesNotes.map(n=>n.id===id?note:n)};
}
export function salesDraftFromBatch(batch,catalog,{date,customer=''}={}){
 if(!batch||batch.status==='cancelled')throw Error('Selecciona un lote o pedido vigente.');
 const items=batch.items.map(item=>{const p=catalog.find(p=>p.id===item.id);if(!p||![50,100].includes(item.size)||!Number.isSafeInteger(item.qty)||item.qty<1)throw Error('El lote contiene un perfume o cantidad inválidos.');return {productId:p.id,name:p.name,reference:p.displayReference??p.reference,category:salesCategory(p),size:item.size,qty:item.qty,price:p['price'+item.size]};});if(!items.length)throw Error('El lote no contiene perfumes.');
 return {customer:batch.purpose.type!=='stock'?(batch.purpose.customerName??''):customer,date,discountEnabled:false,discountPercent:0,paymentType:batch.purpose.type==='gift'?'gift':'cash',items,sourceBatch:{id:batch.id,number:batch.number,type:batch.purpose.type}};
}
export function salesSourceLabel(note){const source=note.sourceBatch;return source?`${source.type==='gift'?'Obsequio':source.type==='customer'?'Pedido':'Lote de stock'} AM-${String(source.number).padStart(4,'0')}`:'';}
export function activeSalesNoteForBatch(state,batchId,excludeNoteId){return (state.salesNotes??[]).find(n=>n.id!==excludeNoteId&&n.sourceBatch?.id===batchId&&salesNoteStatus(n)==='active');}
export function insertSalesNote(state,note,{catalog=[],actor=note.createdBy,at=new Date().toISOString()}={}){
 validateSalesNotes([note]);if((state.salesNotes??[]).some(n=>n.id===note.id))throw Error('Esta nota ya está guardada.');
 if(note.sourceBatch){if(activeSalesNoteForBatch(state,note.sourceBatch.id))throw Error('Este lote o pedido ya tiene una nota de venta vigente. Cancela esa nota antes de generar otra.');if(!(state.batches??[]).some(b=>b.id===note.sourceBatch.id&&b.status!=='cancelled'))throw Error('El lote o pedido de origen ya no está vigente.');}
 const delivery=applySalesDelivery(state,note,{catalog,actor,at});return {...delivery.state,salesNotes:[delivery.note,...(state.salesNotes??[])]};
}

export function salesAccounts(notes){return (notes??[]).filter(n=>salesNoteStatus(n)==='active').reduce((sum,n)=>{const p=salesPaymentSummary(n);if(p.type==='gift')return sum;if(!p.type){sum.unclassified++;return sum;}sum.receivableCents+=p.balanceCents;sum.receivedCents+=p.paidCents;if(p.status==='paid')sum.paidNotes++;return sum;},{receivableCents:0,receivedCents:0,paidNotes:0,unclassified:0});}

function validateSalesDelivery(note){
 if(note.deliverFromStock!==undefined&&typeof note.deliverFromStock!=='boolean')throw Error('Opción de entrega inválida.');
 const delivery=note.stockDelivery;if(delivery===undefined)return;
 if(!delivery||!Number.isFinite(Date.parse(delivery.at))||!['Luis','Ximena'].includes(delivery.by)||!Array.isArray(delivery.items)||!delivery.items.length)throw Error('Registro de entrega inválido.');
 const seen=new Set();for(const item of delivery.items){const key=item?.productId+'-'+item?.size;if(!item||typeof item.productId!=='string'||!/^\d{2,3}$/.test(item.productId)||![50,100].includes(item.size)||!Number.isSafeInteger(item.qty)||item.qty<1||seen.has(key))throw Error('Detalle de entrega inválido.');seen.add(key);}
}
function deliveryQuantities(note){
 const quantities=new Map();
 for(const item of note.items){
  if(![50,100].includes(item.size))continue;
  if(!item.productId)throw Error('Para descontar del stock, selecciona los perfumes de 50 o 100 ml desde el catálogo. Los conceptos personalizados no identifican existencias.');
  const key=item.productId+'-'+item.size,qty=(quantities.get(key)?.qty??0)+item.qty;
  if(!Number.isSafeInteger(qty))throw Error('La cantidad de la entrega excede el límite permitido.');
  quantities.set(key,{productId:item.productId,size:item.size,qty});
 }
 return [...quantities.values()];
}
export function deliveryPlan(state,note,catalog){
 if(!note.deliverFromStock||note.stockDelivery)return [];
 return deliveryQuantities(note).map(item=>{
  const product=catalog.find(p=>p.id===item.productId);
  if(!product)throw Error('No se encontró un perfume de la entrega en el catálogo.');
  const available=state.ready?.[item.productId+'-'+item.size]??0;
  if(!Number.isSafeInteger(available)||available<0)throw Error('Stock inválido.');
  return {...item,name:product.name,available,missing:Math.max(0,item.qty-available)};
 });
}
export function shortageMessage(row){
 return 'Prepare este perfume: '+row.name+' · '+row.size+' ml × '+row.missing;
}
function applySalesDelivery(state,candidate,{actor,catalog,at,original}){
 // Requests are temporary. Only an actual atomic stock update creates the receipt.
 const {deliverFromStock,stockDelivery,...note}=candidate;
 if(original?.stockDelivery){
  const items=deliveryQuantities(note),signature=rows=>JSON.stringify(rows.map(i=>[i.productId,i.size,i.qty]).sort((a,b)=>(a[0]+'-'+a[1]).localeCompare(b[0]+'-'+b[1])));
  if(signature(items)!==signature(original.stockDelivery.items))throw Error('Esta nota ya tiene entrega registrada. Puedes editar precios y datos, pero los perfumes y cantidades entregados deben conservarse. Registra devoluciones físicas en Stock de producto.');
  return {state,note:{...note,stockDelivery:cloneData(original.stockDelivery)}};
 }
 if(!deliverFromStock)return {state,note};
 salesActor(actor);if(!Number.isFinite(Date.parse(at)))throw Error('Fecha de entrega inválida.');
 const items=deliveryQuantities(note);if(!items.length)throw Error('Agrega al menos un perfume del catálogo de 50 o 100 ml para registrar la entrega.');
 const shortages=deliveryPlan(state,{...note,deliverFromStock},catalog).filter(row=>row.missing);
 if(shortages.length)throw Error('Stock insuficiente. '+shortages.map(shortageMessage).join(' · '));
 const ready={...state.ready},movements=[];
 for(const item of items){
  ready[item.productId+'-'+item.size]-=item.qty;
  movements.push({date:at,label:catalog.find(p=>p.id===item.productId).name,detail:`Entrega de nota de venta · ${item.size} ml${note.customer?' · '+note.customer:''}`,delta:-item.qty,unit:'frascos',salesNoteId:note.id,performedBy:actor});
 }
 return {state:{...state,ready,movements:[...movements,...(state.movements??[])]},note:{...note,stockDelivery:{at,by:actor,items}}};
}
