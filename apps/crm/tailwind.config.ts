import type { Config } from 'tailwindcss';
import ds from '../../packages/ds/tailwind.config';

/** The design system's theme; content = this app + the design system's components. */
export default { ...ds, content: ['./index.html', './src/**/*.{ts,tsx}', '../../packages/ds/src/**/*.{ts,tsx}'] } satisfies Config;
