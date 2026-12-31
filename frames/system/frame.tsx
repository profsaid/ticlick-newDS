import { createRoot } from 'react-dom/client';
import '@ticlick/ds/styles/index.css';
import { composeStories, setProjectAnnotations } from '@storybook/react';
import { installDateTimeFields, installPlaceholders } from '@/utils/dateTimeFields-index';
import { PageFrame } from '@/components/templates/PageFrame';
import { audit, measure, params, send } from './shared/bridge';
import { Grid, Stage, type Ex } from './shared/Stage';

setProjectAnnotations([]);
installDateTimeFields(() => {}); installPlaceholders();
const files = import.meta.glob('../../packages/ds/src/**/*.stories.tsx');
const file = params.get('f')!, name = params.get('c')!, thumb = params.has('thumb');
(async () => {
  const mod: any = await files[`../../${file}`]();
  const all: Record<string, any> = composeStories(mod);
  const key = params.get('s') && all[params.get('s')!] ? params.get('s')! : Object.keys(all)[0];
  const S = all[key], render = mod[key].render ?? mod.default.render;
  const ex: Ex = { key, View: S, args: S.args ?? {}, argTypes: { ...mod.default.argTypes, ...mod[key].argTypes }, fixed: !!render && render.length === 0, full: S.parameters?.layout === 'fullscreen' };
  const root = createRoot(document.getElementById('root')!), prop = params.get('grid'), route = params.get('page');
  root.render(prop ? <Grid name={name} ex={ex} prop={prop} options={params.get('o')!.split('|')} />
    : <Stage name={name} ex={ex} wrap={route != null ? (n) => <PageFrame route={route || 'leads'}><div className="p-6"><div className="card p-8 overflow-auto">{n}</div></div></PageFrame> : undefined} />);
  if (route == null) measure(thumb);
  if (params.has('axe')) { const axe = (await import('axe-core')).default; await audit((el) => axe.run(el as any, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa'] })); }
})().catch((e) => send({ t: 'error', message: String(e?.message ?? e) }));
