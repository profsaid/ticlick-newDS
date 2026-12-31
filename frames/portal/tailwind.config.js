import p from '../tailwind.config.js'
import { fileURLToPath } from 'node:url'
const at = (x) => fileURLToPath(new URL(x, import.meta.url))
export default { ...p, content: [at('./*.tsx'), at('../src') + '/**/*.{ts,tsx}'] }
