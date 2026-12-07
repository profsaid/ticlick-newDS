import type { Meta, StoryObj } from '@storybook/react';
import palette from '@/styles/palette.json';
import registry from '@/icons/registry.json';
import { Icon } from '@/components/atoms/Icon';

const meta = { title: 'Foundations/Overview', parameters: { layout: 'padded' } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const P = (palette as { palette: Record<string, string>; raw: string[] }).palette;
const RAW = Array.from(new Set((palette as { raw: string[] }).raw));
const fams = Object.entries(P).reduce<Record<string, [string, string][]>>((acc, [n, v]) => {
  const f = n.split('-')[0];
  (acc[f] ||= []).push([n, v]);
  return acc;
}, {});

const Swatch = ({ name, value, token }: { name: string; value: string; token: string }) => (
  <div className="w-[120px]">
    <div className="h-12 rounded-lg border border-primary-200" style={{ background: value }} />
    <div className="mt-1 text-xs font-medium text-grey-900">{name}</div>
    <div className="text-[11px] text-grey-600">{value}</div>
    <code className="text-[10px] text-grey-500">{token}</code>
  </div>
);

export const Colors: Story = {
  render: () => (
    <div className="space-y-8">
      {Object.entries(fams).map(([f, list]) => (
        <section key={f}>
          <h3 className="mb-3 text-base font-semibold text-grey-1000 capitalize">{f}</h3>
          <div className="flex flex-wrap gap-4">
            {list.filter(([n]) => n.includes('-')).map(([n, v]) => <Swatch key={n} name={n} value={v} token={`--c-${n}`} />)}
          </div>
        </section>
      ))}
      <section>
        <h3 className="mb-1 text-base font-semibold text-grey-1000">Values used by the prototype with no token yet</h3>
        <p className="mb-3 text-sm text-grey-600">Decision S4 — these need token names. Until then they are `--raw-…` variables.</p>
        <div className="flex flex-wrap gap-4">
          {RAW.map((v) => <Swatch key={v} name={v} value={v} token={`--raw-${v.slice(1).toLowerCase()}`} />)}
        </div>
      </section>
    </div>
  ),
};

const sizes = [11, 12, 13, 14, 15, 16, 18, 20];
export const Typography: Story = {
  render: () => (
    <div className="space-y-3 text-grey-800">
      <p className="text-sm text-grey-600">Poppins 400 / 500 / 600 / 400 italic. Sizes in use in the prototype:</p>
      {sizes.map((s) => (
        <div key={s} className="flex items-baseline gap-6">
          <code className="w-12 text-xs text-grey-500">{s}px</code>
          <span style={{ fontSize: s }} className="font-normal">Regular 400</span>
          <span style={{ fontSize: s }} className="font-medium">Medium 500</span>
          <span style={{ fontSize: s }} className="font-semibold">Semibold 600</span>
          <span style={{ fontSize: s }} className="italic">Italic 400</span>
        </div>
      ))}
    </div>
  ),
};

export const ControlHeights: Story = {
  name: 'Spacing & control heights',
  render: () => (
    <div className="flex items-end gap-4">
      {[28, 32, 36, 40, 44, 48, 56].map((h) => (
        <div key={h} className="text-center">
          <div className="w-16 rounded-lg bg-primary-100" style={{ height: h }} />
          <code className="text-xs text-grey-600">{h}</code>
        </div>
      ))}
      <div className="ml-8 text-sm text-grey-600">Shell: status bar 80 · side menu 264 (collapsed 80)</div>
    </div>
  ),
};

export const Radii: Story = {
  render: () => (
    <div className="flex gap-4">
      {[4, 6, 8, 12, 16, 9999].map((r) => (
        <div key={r} className="text-center">
          <div className="h-16 w-16 border border-primary-300 bg-primary-50" style={{ borderRadius: r }} />
          <code className="text-xs text-grey-600">{r === 9999 ? 'full' : r}</code>
        </div>
      ))}
    </div>
  ),
};

type Reg = { icons: Record<string, unknown>; duplicates: Record<string, string[]> };
const REG = registry as unknown as Reg;
const groups = Object.keys(REG.icons).sort().reduce<Record<string, string[]>>((a, k) => {
  (a[k.split(':')[0]] ||= []).push(k);
  return a;
}, {});
const GROUP_NAME: Record<string, string> = {
  v: 'v: — Vuesax (from Figma)', vx: 'vx: — Vuesax stroke set', tc: 'tc: — Ticlick iconset, linear',
  tcb: 'tcb: — Ticlick iconset, bold', fg: 'fg: — chat', ft: 'ft: — field types', p: 'p: — legacy fallback',
};

export const Icons: Story = {
  render: () => (
    <div className="space-y-8">
      <p className="text-sm text-grey-600">{Object.keys(REG.icons).length} icons from the prototype, drawn by its own icon functions. Duplicates across sets: {Object.keys(REG.duplicates).length}.</p>
      {Object.entries(groups).map(([g, list]) => (
        <section key={g}>
          <h3 className="mb-3 text-base font-semibold text-grey-1000">{GROUP_NAME[g] ?? g} ({list.length})</h3>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(112px,1fr))] gap-2">
            {list.map((k) => (
              <div key={k} className="flex flex-col items-center gap-2 rounded-lg border border-primary-100 p-3 text-grey-800">
                <Icon name={k} size={24} />
                <code className="break-all text-center text-[10px] text-grey-600">{k}</code>
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  ),
};
