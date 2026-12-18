// Standard perfumes have both price fields and normally no explicit size.
export function isCatalogPerfume(product){
 const size=product.size??product.ml;
 if(size!=null&&!/^(50|100)(?:\s*ml)?$/i.test(String(size).trim()))return false;
 const label=[product.name,product.type,product.presentation,product.format].join(' ');
 return Number.isFinite(product.price50)&&Number.isFinite(product.price100)
  &&!product.tester&&!product.isTester&&!/\b(probador(?:es)?|testers?|muestras?)\b/i.test(label)
  &&!Array.from(label.matchAll(/\b(\d+(?:[.,]\d+)?)\s*ml\b/gi)).some(match=>!['50','100'].includes(match[1]));
}
