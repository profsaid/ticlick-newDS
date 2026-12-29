// @ts-nocheck — literal port of the prototype's script (16 Dec, proto-2026-12-02 bedf8cf).
/** Prototype 16 Dec 11:22–11:51 (Saeed): every text field has a placeholder — taken from its label ("Enter …", "Write …", "name@example.com", "https://", "0"). */
let installed = false;
export function installPlaceholders(): void {
  if (installed || typeof document === 'undefined') return;
  installed = true;
/* ---------- every text field has a placeholder */
const PH=el=>{if(el.dataset.noph!==undefined||el.placeholder||el.disabled||el.readOnly||el.type==='hidden'||el.dataset.dt)return;const t=el.type;if(el.tagName==='INPUT'&&!['text','email','url','tel','number','search',''].includes(t))return;
 const lab=el.closest('label');let l=el.getAttribute('aria-label')||(lab?[...lab.childNodes].filter(n=>n!==el&&!(n.contains&&n.contains(el))).map(n=>n.textContent).join(' '):'')||el.closest('div')?.previousElementSibling?.textContent||'';
 l=l.replace(/\*|\(optional\)/gi,'').replace(/\s+/g,' ').trim();if(!l||l.length>40)l=el.tagName==='TEXTAREA'?'details':'a value';
 el.placeholder=t==='email'?'name@example.com':t==='url'?'https://':t==='tel'?'+20 1001234567':t==='number'?'0':el.tagName==='TEXTAREA'?(/note/i.test(l)?'Add a note':`Write ${l.toLowerCase()}`):`Enter ${l.toLowerCase()}`};
{const scan=root=>root.querySelectorAll?.('input,textarea').forEach(PH);new MutationObserver(ms=>ms.forEach(m=>m.addedNodes.forEach(n=>{if(n.nodeType!==1)return;if(n.matches?.('input,textarea'))PH(n);scan(n)}))).observe(document.body,{childList:true,subtree:true});scan(document)}


}
