// @ts-nocheck — literal port of the prototype's script (16 Dec, proto-2026-12-02 9243979); kept as written so it behaves the same.
/**
 * Prototype 16 Dec 10:22–11:06 (Saeed): every date and time field of the system — icon at the end, a click opens the design-system picker
 * (days with month / year quick pick, Today, Clear, min / max; times every 15 minutes in 12-hour form), typing still works.
 * The value stays ISO (2026-12-16) / 24 h (14:30) for the code; the field shows 16 Dec 2026 / 2:30 PM.
 * Works on any `<input type="date">` / `<input type="time">` in the page (also React-controlled ones). Opt out with `data-nodt` on a parent.
 */
const IC_L = "<svg width=\"16\" height=\"16\" viewBox=\"0 0 16 16\" fill=\"currentColor\" data-ic=\"chevron\" aria-hidden=\"true\"><path fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\" d=\"M10.03 2.72L5.69 7.07C5.17 7.58 5.17 8.42 5.69 8.93L10.03 13.28\" stroke=\"currentColor\" stroke-width=\"1.5\"/></svg>";
const IC_R = "<svg width=\"16\" height=\"16\" viewBox=\"0 0 16 16\" fill=\"currentColor\" style=\"transform:rotate(180deg);\" data-ic=\"chevron\" aria-hidden=\"true\"><path fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\" d=\"M10.03 2.72L5.69 7.07C5.17 7.58 5.17 8.42 5.69 8.93L10.03 13.28\" stroke=\"currentColor\" stroke-width=\"1.5\"/></svg>";
const IC_D = "<svg width=\"14\" height=\"14\" viewBox=\"0 0 16 16\" fill=\"currentColor\" style=\"color:#584777;transform:rotate(-90deg);\" data-ic=\"chevron\" aria-hidden=\"true\"><path fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\" d=\"M10.03 2.72L5.69 7.07C5.17 7.58 5.17 8.42 5.69 8.93L10.03 13.28\" stroke=\"currentColor\" stroke-width=\"1.5\"/></svg>";
let installed = false;
export function installDateTimeFields(toast: (text: string) => void = () => undefined): void {
  if (installed || typeof document === 'undefined') return;
  installed = true;
/* ---------- date and time fields: icon at the end, click opens our picker, typing still works.
   The value stays ISO (2026-12-16) / 24 h (14:30) for the code; the field shows 16 Dec 2026 / 2:30 PM. */
{const MS=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],ML=['January','February','March','April','May','June','July','August','September','October','November','December'];
const D=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value'),pad=n=>String(n).padStart(2,'0');
const iso=(y,m,d)=>{const x=new Date(y,m-1,d);return x.getFullYear()===y&&x.getMonth()===m-1&&x.getDate()===d?`${y}-${pad(m)}-${pad(d)}`:null};
const fD=v=>{const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(v||'');return m?`${+m[3]} ${MS[+m[2]-1]} ${m[1]}`:''};
const pD=s=>{s=(s||'').trim();if(!s)return '';let m;if(m=/^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(s))return iso(+m[1],+m[2],+m[3]);if(m=/^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{4})$/.exec(s))return iso(+m[3],+m[2],+m[1]);
 if(m=/^(\d{1,2})\s+([A-Za-z]{3,})\.?\s+(\d{4})$/.exec(s)){const i=MS.findIndex(x=>x.toLowerCase()===m[2].slice(0,3).toLowerCase());if(i>-1)return iso(+m[3],i+1,+m[1])}return null};
const fT=v=>{const m=/^(\d{1,2}):(\d{2})/.exec(v||'');if(!m)return '';const h=+m[1];return `${h%12||12}:${m[2]} ${h<12?'AM':'PM'}`};
const pT=s=>{s=(s||'').trim().toLowerCase().replace(/\s+/g,'');if(!s)return '';const m=/^(\d{1,2})(?::?(\d{2}))?(am|pm|a|p)?$/.exec(s);if(!m)return null;let h=+m[1],mi=+(m[2]||0);if(mi>59)return null;if(m[3]){if(h<1||h>12)return null;h=h%12+(m[3][0]==='p'?12:0)}else if(h>23)return null;return `${pad(h)}:${pad(mi)}`};
const ICO={date:`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='20' height='20' viewBox='0 0 24 24' fill='none' stroke='%23584777' stroke-width='1.5' stroke-linecap='round'%3E%3Cpath d='M8 2v3M16 2v3M3.5 9.09h17M21 8.5V17c0 3-1.5 5-5 5H8c-3.5 0-5-2-5-5V8.5c0-3 1.5-5 5-5h8c3.5 0 5 2 5 5Z'/%3E%3Cpath d='M15.7 13.7h.01M15.7 16.7h.01M11.995 13.7h.01M11.995 16.7h.01M8.294 13.7h.01M8.294 16.7h.01' stroke-width='2'/%3E%3C/svg%3E")`,
 time:`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='20' height='20' viewBox='0 0 24 24' fill='none' stroke='%23584777' stroke-width='1.5' stroke-linecap='round'%3E%3Cpath d='M22 12c0 5.52-4.48 10-10 10S2 17.52 2 12 6.48 2 12 2s10 4.48 10 10Z'/%3E%3Cpath d='m15.71 15.18-3.1-1.85c-.54-.32-.98-1.09-.98-1.72v-4.1'/%3E%3C/svg%3E")`};
const st=document.createElement('style');st.textContent=`input[type=number].tnum::-webkit-inner-spin-button,input[type=number].tnum::-webkit-outer-spin-button{-webkit-appearance:none;margin:0}input[type=number].tnum{-moz-appearance:textfield}input[data-dt]{background-image:var(--dti)!important;background-repeat:no-repeat!important;background-position:right 12px center!important;background-size:20px!important;padding-right:42px!important;cursor:pointer}input[data-dt]:disabled{cursor:default;opacity:.7}`;document.head.appendChild(st);
const conv=el=>{if(el.dataset.dt||el.closest('[data-nodt]'))return;const k=el.type==='date'?'date':'time',v=D.get.call(el);el.dataset.dt=k;el.type='text';el.autocomplete='off';if(!el.placeholder)el.placeholder=k==='date'?'dd/mm/yyyy':'hh:mm AM';el.style.setProperty('--dti',ICO[k]);
 Object.defineProperty(el,'value',{configurable:true,get(){return el.dataset.v||''},set(x){x=x==null?'':String(x);const n=x===''?'':(k==='date'?pD(x):pT(x));el.dataset.v=n||'';D.set.call(el,n?(k==='date'?fD(n):fT(n)):'')}});el.value=v;
 el.addEventListener('blur',()=>{const raw=D.get.call(el),n=raw.trim()===''?'':(k==='date'?pD(raw):pT(raw));if(n===null){D.set.call(el,k==='date'?fD(el.dataset.v):fT(el.dataset.v));toast(k==='date'?'Use a date like 16/12/2026':'Use a time like 2:30 PM');return}if(n!==el.dataset.v){el.value=n;el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}))}else el.value=n})};
const scan=root=>root.querySelectorAll?.('input[type=date],input[type=time]').forEach(conv);
new MutationObserver(ms=>ms.forEach(m=>m.addedNodes.forEach(n=>{if(n.nodeType!==1)return;if(n.matches?.('input[type=date],input[type=time]'))conv(n);scan(n)}))).observe(document.body,{childList:true,subtree:true});scan(document);
let pop=null,inp=null;const close=()=>{pop?.remove();pop=null;inp=null};
const set=v=>{const i=inp;i.value=v;i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new Event('change',{bubbles:true}));close();i.focus()};
const today=()=>{const d=new Date();return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`};
const btn=(cls,attrs,txt)=>`<button type="button" class="${cls}" ${attrs}>${txt}</button>`;
const drawD=()=>{const v=inp.value,tdy=today(),mn=inp.getAttribute('min')||'',mx=inp.getAttribute('max')||'',y=+pop.dataset.y,m=+pop.dataset.m,view=pop.dataset.view;const out=s=>(mn&&s<mn)||(mx&&s>mx);
 const nav=(l,lab)=>`<div class="flex items-center justify-between gap-1 mb-2">${btn('iconbtn !w-8 !h-8 !rounded-lg','data-dpn="-1" aria-label="Previous"',IC_L)}${lab}${btn('iconbtn !w-8 !h-8 !rounded-lg','data-dpn="1" aria-label="Next"',IC_R)}</div>`;
 let h='';
 if(view==='days'){const f=new Date(y,m,1),s0=(f.getDay()+6)%7,nd=new Date(y,m+1,0).getDate();let c='';for(let i=0;i<s0;i++)c+='<span></span>';for(let d=1;d<=nd;d++){const s=`${y}-${pad(m+1)}-${pad(d)}`,o=out(s),on=s===v;c+=btn(`h-9 rounded-lg text-sm tnum ${on?'bg-primary-1000 text-white font-semibold':o?'text-grey-400 cursor-not-allowed':s===tdy?'text-primary-1000 font-semibold ring-1 ring-inset ring-primary-300 hover:bg-primary-100':'text-grey-900 hover:bg-primary-100'}`,`data-dpd="${s}" ${o?'disabled':''}`,d)}
  h=nav(0,`<span class="flex items-center gap-1">${btn('h-8 px-2 rounded-lg text-sm font-semibold text-grey-1000 hover:bg-primary-50 inline-flex items-center gap-1','data-dpv="months" aria-label="Choose month"',ML[m]+IC_D)}${btn('h-8 px-2 rounded-lg text-sm font-semibold text-grey-1000 hover:bg-primary-50 inline-flex items-center gap-1','data-dpv="years" aria-label="Choose year"',y+IC_D)}</span>`)+`<div class="grid grid-cols-7 gap-1 text-center text-xs text-grey-500 mb-1">${['Mo','Tu','We','Th','Fr','Sa','Su'].map(x=>`<span>${x}</span>`).join('')}</div><div class="grid grid-cols-7 gap-1">${c}</div>
  <div class="flex items-center justify-between mt-2 pt-2 border-t border-primary-100">${btn('text-sm font-medium text-grey-600 hover:underline','data-dpx','Clear')}${btn('text-sm font-medium text-primary-1000 hover:underline disabled:text-grey-400',`data-dpd="${tdy}" ${out(tdy)?'disabled':''}`,'Today')}</div>`}
 else if(view==='months'){h=nav(0,btn('h-8 px-2 rounded-lg text-sm font-semibold text-grey-1000 hover:bg-primary-50','data-dpv="years"',y))+`<div class="grid grid-cols-3 gap-1.5">${MS.map((x,i)=>btn(`h-10 rounded-lg text-sm ${i===m?'bg-primary-1000 text-white font-semibold':'text-grey-900 hover:bg-primary-100'}`,`data-dpm="${i}"`,x)).join('')}</div>`}
 else{const s=y-y%12;h=nav(0,`<span class="text-sm font-semibold text-grey-1000 tnum">${s} – ${s+11}</span>`)+`<div class="grid grid-cols-3 gap-1.5">${Array.from({length:12},(_,i)=>s+i).map(x=>btn(`h-10 rounded-lg text-sm tnum ${x===y?'bg-primary-1000 text-white font-semibold':'text-grey-900 hover:bg-primary-100'}`,`data-dpy="${x}"`,x)).join('')}</div>`}
 pop.innerHTML=h};
const drawT=()=>{const v=inp.value;let h='';for(let i=0;i<96;i++){const s=`${pad(i/4|0)}:${pad(i%4*15)}`;h+=btn(`w-full h-9 px-3 rounded-lg text-left text-sm tnum ${s===v?'bg-primary-1000 text-white font-semibold':'text-grey-900 hover:bg-primary-100'}`,`data-dpt="${s}"`,fT(s))}pop.innerHTML=`<div class="max-h-[240px] overflow-y-auto pr-1" data-tl>${h}</div>`;const on=pop.querySelector(`[data-dpt="${v||'09:00'}"]`)||pop.querySelector('[data-dpt="09:00"]');const L=pop.querySelector('[data-tl]');L.scrollTop=on.offsetTop-L.clientHeight/2+18};
const open=el=>{if(pop&&inp===el)return;close();inp=el;const k=el.dataset.dt;pop=document.createElement('div');pop.className=`fixed z-[400] ${k==='date'?'w-[296px]':'w-[180px]'} rounded-xl border border-primary-200 bg-white shadow-xl p-2.5`;pop.setAttribute('role','dialog');pop.setAttribute('aria-label',k==='date'?'Choose date':'Choose time');
 if(k==='date'){const d=el.value?new Date(el.value+'T00:00'):new Date();pop.dataset.y=d.getFullYear();pop.dataset.m=d.getMonth();pop.dataset.view='days';document.body.appendChild(pop);drawD()}else{document.body.appendChild(pop);drawT()}
 const r=el.getBoundingClientRect(),h=pop.offsetHeight;pop.style.left=Math.max(8,Math.min(r.right-pop.offsetWidth,innerWidth-pop.offsetWidth-8))+'px';pop.style.top=(r.bottom+6+h>innerHeight-8?Math.max(8,r.top-6-h):r.bottom+6)+'px';
 pop.addEventListener('mousedown',e=>e.preventDefault());
 pop.addEventListener('click',e=>{e.stopPropagation();let x;const d=pop.dataset;
  if(x=e.target.closest('[data-dpn]')){const n=+x.dataset.dpn;if(d.view==='days'){let m=+d.m+n,y=+d.y;if(m<0){m=11;y--}if(m>11){m=0;y++}d.m=m;d.y=y}else d.y=+d.y+(d.view==='years'?12:1)*n;return drawD()}
  if(x=e.target.closest('[data-dpv]')){d.view=x.dataset.dpv;return drawD()}
  if(x=e.target.closest('[data-dpm]')){d.m=x.dataset.dpm;d.view='days';return drawD()}
  if(x=e.target.closest('[data-dpy]')){d.y=x.dataset.dpy;d.view='months';return drawD()}
  if(x=e.target.closest('[data-dpd]'))return x.disabled||set(x.dataset.dpd);
  if(x=e.target.closest('[data-dpt]'))return set(x.dataset.dpt);
  if(e.target.closest('[data-dpx]'))set('')})};
document.addEventListener('click',e=>{if(pop&&!pop.contains(e.target)&&e.target!==inp)close();const el=e.target.closest?.('input[data-dt]');if(el&&!el.disabled&&!el.readOnly)open(el)},true);
document.addEventListener('keydown',e=>{if(!pop){const el=document.activeElement;if(el?.dataset?.dt&&e.key==='ArrowDown'){e.preventDefault();open(el)}return}if(e.key==='Escape'){e.stopPropagation();close()}if(e.key==='Tab')close()},true);
addEventListener('scroll',e=>{if(pop&&!pop.contains(e.target))close()},true);addEventListener('resize',close);}


}
