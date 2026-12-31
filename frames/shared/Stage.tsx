import { Component, useEffect, useState, type ComponentType, type ReactNode } from 'react';
import { jsx, onShell, params, plain, send } from './bridge';

export class Guard extends Component<{ children: ReactNode }, { e?: Error }> {
  state: { e?: Error } = {};
  static getDerivedStateFromError(e: Error) { return { e }; }
  componentDidCatch(e: Error) { send({ t: 'error', message: e.message }); }
  render() { return this.state.e ? <p style={{ font: '14px/22px Poppins,sans-serif', color: '#C81E1E', maxWidth: 420 }}>This example stopped: {this.state.e.message}</p> : this.props.children; }
}
export interface Ex { key: string; args: Record<string, any>; argTypes: Record<string, any>; fixed: boolean; full?: boolean; list?: { key: string; note?: string }[]; View: ComponentType<any> }
const back = (o: Record<string, any>) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v === '__unset' ? undefined : v]));

/** Renders one example with the values edited on the docs page. */
export function Stage({ name, ex, wrap }: { name: string; ex: Ex; wrap?: (n: ReactNode) => ReactNode }) {
  const [o, setO] = useState<Record<string, any>>({}), [n, setN] = useState(0);
  useEffect(() => { onShell((m) => { if (m.t === 'args') setO(back(m.args)); if (m.t === 'reset') { setO({}); setN((x) => x + 1); } }); }, []);
  const args = { ...ex.args, ...o };
  useEffect(() => { send({ t: 'ready', story: ex.key, args: plain(ex.args), argTypes: JSON.parse(JSON.stringify(ex.argTypes ?? {}, (_, x) => (typeof x === 'function' ? undefined : x))), fixed: ex.fixed, list: ex.list }); }, []);
  useEffect(() => { if (!ex.fixed) send({ t: 'code', code: jsx(name, args) }); }, [o]);
  const thumb = params.has('thumb'), canvas = params.get('bg') !== 'card';
  const node = <Guard key={n}><ex.View {...o} /></Guard>;
  if (wrap) return <>{wrap(node)}</>;
  return <div data-stage={ex.full ? '1' : '81'} style={{ minHeight: thumb ? undefined : '100vh', width: ex.full ? '100%' : 'max-content', minWidth: thumb ? undefined : '100%', boxSizing: 'border-box', padding: ex.full || thumb ? 0 : 40, display: 'flex', ...(canvas && !ex.full && !thumb ? { background: '#F9F8FA', backgroundImage: 'radial-gradient(rgba(140,111,195,.16) 1px, transparent 1px)', backgroundSize: '18px 18px' } : {}) }}>
    <div style={{ margin: 'auto', minWidth: 0, width: ex.full ? '100%' : undefined, maxWidth: params.has('narrow') ? 'calc(100vw - 80px)' : undefined }}>{node}</div></div>;
}
/** Every value of one prop, side by side, with its code. */
export function Grid({ name, ex, prop, options }: { name: string; ex: Ex; prop: string; options: string[] }) {
  return <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(min(100%,300px),1fr))', gap: 16, padding: 4 }}>{options.map((v) => <div key={v} style={{ border: '1px solid #EAE6F1', borderRadius: 16, padding: 12, background: '#fff', minWidth: 0 }}>
    <div style={{ minHeight: 90, display: 'flex', overflow: 'auto', background: '#F9F8FA', borderRadius: 12, padding: 16 }}><div style={{ margin: 'auto' }}><Guard><ex.View {...{ [prop]: v }} /></Guard></div></div>
    <pre style={{ margin: '8px 0 0', overflow: 'auto', borderRadius: 8, background: '#1A0F2E', color: '#EDE7FA', padding: 12, font: '12px/20px ui-monospace,Menlo,monospace' }}>{jsx(name, { ...ex.args, [prop]: v })}</pre></div>)}</div>;
}
