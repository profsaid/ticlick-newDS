#!/usr/bin/env python3
"""Extracts the table of every table page of the prototype (offline copy) into packages/mocks/data/<route>.json.
Each cell becomes a typed descriptor ({k: 'txt' | 'who' | 'pill' ...}) that apps/crm/src/shared/table/cells.tsx renders with the library's cells.
Run from the repo root:  python3 -I packages/mocks/scripts/extract.py"""
import json, pathlib, sys
from playwright.sync_api import sync_playwright
repo = pathlib.Path(__file__).resolve().parents[3]
root = repo / "packages/ds"  # the offline prototype copy lives in packages/ds/scripts/ref
import os
out = pathlib.Path(os.environ.get("OUT") or repo / "packages/mocks/data")
ROUTES = ("reminders:All|reminders all-placements host-companies tasks universities announcements system-users:Staff system-users:Partners system-users:Roles "
          "tracker:Completed tracker:Exited tracker:Archived dashboard:Employee accounting:Invoices accounting:Payments accounting:Products sa/accounting:Invoices sa/accounting:Payments commissions applications all-participants placements tracker documents sa/programs programs sa/applications sa/school-applications sa/documents sa/tracker").split()
JS = r"""
(opts)=>{
const T=s=>(s||'').replace(/\s+/g,' ').trim();
function desc(td){
  const f=td.firstElementChild, t=T(td.innerText);
  if(!f) return t&&t!=='—'?{k:'txt',t}:{k:'dash'};
  const c=f.className&&f.className.baseVal===undefined?f.className:'';
  const q=s=>td.querySelector(s);
  if(f.matches('.fc')&&f.dataset.act==='flEdit'){const w=f.dataset.w,fl=flOf(findRow(f.dataset.id).row)[w]||null;return {k:'flight',id:f.dataset.id,w,fl}}
  if(f.matches('.fc')){const fc=f.dataset.fc,lab=(f.getAttribute('aria-label')||'').replace(/^(Edit|Copy) /,'').replace(/ [^ ]*@.*$/,'').replace(/ \+?\d[\d ]*$/,'');
    const ty=(c.match(/fc-(dd|single|multi|short|date|country|phone|long|num|link|email)\b/)||[])[1]||'single';
    const v=q('.fc-v')?T(q('.fc-v').innerText):'';
    const tags=[...td.querySelectorAll('.fc-v .pill')].map(e=>T(e.innerText));
    return {k:'fc',fc,ty,lab:f.getAttribute('aria-label')||'',v:f.dataset.num||v,tags,pcls:(td.querySelector('.fc-v .pill')||{}).className||'',copy:f.classList.contains('fc-copy'),...(f.classList.contains('fc-stg')?{ready:true}:{})};}
  if(q('.ring-2')){return {k:'flags',names:[...td.querySelectorAll('.ring-2')].map(e=>e.title),more:T(td.innerText)}}
  if(f.matches('span.flex.items-center.gap-2')&&f.querySelector('svg[viewBox="0 0 3 3"]')){return {k:'cc',t:T(f.innerText)}}
  if(f.matches('div.flex')&&f.querySelector('span.rounded-lg.font-bold')){const ab=f.querySelector('span.rounded-lg.font-bold'),lt=f.querySelector('.leading-tight');return {k:'school',abbr:T(ab.innerText),name:T(lt.children[0].innerText),city:T(lt.children[1].innerText)}}
  if(q('[data-act=uaNext]')){const b=q('[data-act=uaNext]');return {k:'next',t:T(b.innerText)}}
  if(q('[data-act=saTog]')){return {k:'satog',t:T(td.innerText),a:T(q('.leading-tight').children[0].innerText),b:T(q('.leading-tight').children[1].innerText),cb:q('.leading-tight').children[1].className,name:(q('[data-act=saTog]').getAttribute('aria-label')||'')}}
  if(f.matches('span.inline-flex')&&q('[data-tip]')&&!q('.inv-add')){const s=q('[data-tip]');return {k:'inv',tip:s.dataset.tip,t:T(td.innerText)}}
  if(q('.app-cell')){const b=q('.app-cell');return {k:'app',a:b.getAttribute('aria-label')}}
  if(q('.doc-ico')){const b=q('.doc-ico');return {k:'doc',a:b.getAttribute('aria-label'),tip:b.dataset.tip||''}}
  if(q('.inv-add')){const s=q('[data-tip]');return {k:'inv',tip:s?s.dataset.tip:'',t:T(td.innerText)}}
  if(q('.pl-cell')){const b=q('.pl-pill')||q('.pl-cell > *');const tr=td.closest('tr');const r=tr&&findRow(tr.dataset.id)?.row;const v=r&&plView(r);return {k:'pl',t:T(b.innerText),tip:b.dataset.tip||'',cls:b.className,pv:v?{state:v.state,assigned:v.assigned||[],rej:v.rej||[],items:(v.items||[]).map(plFull)}:null}}
  if(q('.fit')){return {k:'fit',items:[...td.querySelectorAll('.fit-i')].map(e=>e.dataset.t||T(e.innerText))}}
    if(q('[data-act=cellNote]')){const tp=q('[data-tip]');return {k:'notes',t,tip:tp?tp.dataset.tip:''}}
  if(f.matches('div.flex.items-center.gap-1,div.flex.items-center.gap-2')&&f.querySelector('button[aria-label]')&&!f.querySelector('.cell,.rounded-full'))
    return {k:'acts',a:[...f.querySelectorAll('button')].map(b=>b.getAttribute('aria-label')),act:[...f.querySelectorAll('button')].map(b=>b.dataset.act)};
  const av=f.querySelector&&f.querySelector('.rounded-full.shrink-0');
  if(av&&f.matches('div')&&f.querySelector('.leading-tight')){const lt=f.querySelector('.leading-tight');const nm=T(lt.children[0].innerText);const sub=lt.children[1]?T(lt.children[1].innerText):'';
    const w=av.style.width; return {k:w?'pax':'who',name:nm,sub,w:w||'32px',tone:av.className};}
  if(f.matches('div.leading-tight')&&f.children.length>=2){return {k:'two',a:T(f.children[0].innerText),b:T(f.children[1].innerText),cls:f.children[0].className,cb:f.children[1].className,...(f.children[0].querySelector('svg[data-ic=info]')?{ico:'info'}:{})}}
  if(f.matches('.pill')&&td.children.length===1){return {k:'pill',t,cls:f.className,ico:(f.querySelector('svg')||{dataset:{}}).dataset.ic||''}}
  if(f.matches('.tnum')&&td.children.length===1){return {k:'num',t}}
  if(f.matches('.cell')&&td.children.length===1&&!f.children.length){return {k:'txt',t,cls:f.className}}
  if(f.matches('.text-grey-500')&&(t==='—'||t==='–'))return {k:'dash',t};
  if(f.matches('.text-grey-600')&&td.children.length===1){return {k:'muted',t,cls:f.className}}
  if(f.matches('.tip')){return {k:'appt',t,color:f.style.color,tip:f.dataset.tip}}
  return {k:'raw',t,html:td.innerHTML.slice(0,400)};
}
const [route,tab]=opts;
const tb=document.querySelector('#page table.tbl'); if(!tb) return null;
const cols=[...tb.querySelectorAll('thead th')].slice(1).map((th,i)=>{const col=tb.querySelectorAll('colgroup col')[i+1];const sb=th.querySelector('button');return {label:T(th.innerText),w:parseInt(col&&col.style.width)||th.offsetWidth,sort:!!th.querySelector('[data-act=sort],[aria-label*=Sort],[data-sort]')||/sort/i.test(th.innerHTML),dot:(th.querySelector('.rounded-full.w-1\\.5')||{}).className||'',ico:th.querySelector('svg')?th.querySelector('svg').dataset.ic||'':''}});
const rows=[...tb.querySelectorAll('tbody tr[data-id]')].map(tr=>({id:tr.dataset.id,cls:tr.className.replace(/clickable|sel/g,'').trim(),cells:[...tr.children].slice(1).map(desc)}));
const pager=document.querySelector('.pgr');const pt=pager?T(pager.innerText):'';
const tbar=document.querySelector('#page .np-tcard > div:first-child, #page .card > div:first-child');
const btns=[...document.querySelectorAll('#page .np-tcard > div:first-child button.btn, #page .card > div:first-child button.btn')].map(b=>T(b.innerText));
return {route,tab,cols,rows,pager:pt,btns,tabs:[...document.querySelectorAll('#page .tabrow button')].map(b=>({t:T(b.innerText),on:b.classList.contains('on')}))};
}
"""
if __name__ == "__main__":
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page(viewport={"width": 1512, "height": 982})
        pg.route("**/*", lambda r: r.continue_() if r.request.url.startswith("file:") else r.abort())
        pg.goto((root / "scripts/ref/proto-offline.html").as_uri() + "#leads"); pg.wait_for_timeout(1800)
        for spec in (sys.argv[1:] or ROUTES):  # pass route specs to extract only those
            route, _, tab = spec.partition(":")
            tab = tab.replace("|", " ")
            pg.evaluate(f"location.hash='#{route}'"); pg.wait_for_timeout(1800)
            if tab:
                pg.evaluate("t=>{const b=[...document.querySelectorAll('#page .tabrow button')].find(x=>x.innerText.trim().startsWith(t));b&&b.click()}", tab); pg.wait_for_timeout(900)
            d = pg.evaluate(JS, [route, tab])
            name = route.replace("/", "_") + (("__" + tab.replace(" ", "-").replace("&", "and").lower()) if tab else "")
            if d is None: print("NO TABLE", spec); continue
            if route == "sa/accounting":  # sample rows of `#sa/accounting`, filed beside the accounting ones
                name, d["route"] = "accounting__sa-" + tab.lower(), "accounting"
            (out / f"{name}.json").write_text(json.dumps(d, ensure_ascii=False, indent=0))
            kinds = {}
            for r in d["rows"]:
                for c in r["cells"]: kinds[c["k"]] = kinds.get(c["k"], 0) + 1
            print(name, len(d["cols"]), "cols", len(d["rows"]), "rows", kinds)
