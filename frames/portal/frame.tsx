import { createRoot } from 'react-dom/client';
import '@fontsource/poppins/latin-400.css'; import '@fontsource/poppins/latin-400-italic.css'; import '@fontsource/poppins/latin-500.css'; import '@fontsource/poppins/latin-600.css'; import '@fontsource/poppins/latin-700.css';
import '../src/index.css';
import { Store } from '../src/store';
import { Toasts } from '../src/ui';
import { DocsRouter } from './router';
import { STORIES, FOUNDATIONS } from './stories';
import { audit, measure, params, send } from './shared/bridge';
import { Grid, Stage, type Ex } from './shared/Stage';

try { localStorage.removeItem('sp-proto'); } catch { /* storage blocked */ }
const name = params.get('c')!, thumb = params.has('thumb'), root = createRoot(document.getElementById('root')!);
const shell = (n: any) => <Store><Toasts><DocsRouter>{n}</DocsRouter></Toasts></Store>;
const fnd = params.get('foundation');
if (fnd) { const F = FOUNDATIONS[fnd]; root.render(shell(<div className="p-6"><F /></div>)); measure(false); }
else {
  const c = STORIES[name];
  if (!c) send({ t: 'error', message: 'No example yet' });
  else {
    const key = params.get('s') && c.stories[params.get('s')!] ? params.get('s')! : Object.keys(c.stories)[0], s = c.stories[key], C = c.component, args = { ...c.args, ...s.args };
    const View = (p: any) => { const a = { ...args, ...p }; const R = s.render ?? c.render; return R ? <R {...a} /> : <C {...a} />; };
    const fixed = !!s.render && s.render.length === 0;
    const ex: Ex = { key, View, args, argTypes: c.argTypes ?? {}, fixed, full: c.full, list: Object.entries(c.stories).map(([k, x]) => ({ key: k, note: x.note })) }, prop = params.get('grid');
    root.render(shell(prop ? <Grid name={name} ex={ex} prop={prop} options={params.get('o')!.split('|')} /> : <Stage name={name} ex={ex} />));
    measure(thumb);
    if (params.has('axe')) import('axe-core').then((m) => audit((el) => m.default.run(el as any, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa'] })));
  }
}
