import type { Config } from 'tailwindcss';
import ds from '../../packages/ds/tailwind.config';
import { fileURLToPath } from 'node:url';
const at = (p: string) => fileURLToPath(new URL(p, import.meta.url));
export default { ...ds, content: [at('./*.tsx'), at('../crm/src') + '/**/*.{ts,tsx}', at('../../packages/ds/src') + '/**/*.{ts,tsx}'] } satisfies Config;
