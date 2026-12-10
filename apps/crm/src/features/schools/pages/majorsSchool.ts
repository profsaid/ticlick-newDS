import { useSyncExternalStore } from 'react';

/** The school the Majors page is narrowed to (prototype `S.majSchool`): set by the Majors pill of a Schools row, cleared by the chip's ✕ and by the Schools / Majors tabs. */
let school: string | null = null;
const subs = new Set<() => void>();
export const setMajorsSchool = (s: string | null) => { school = s; subs.forEach((f) => f()); };
export const useMajorsSchool = () => useSyncExternalStore((f) => { subs.add(f); return () => { subs.delete(f); }; }, () => school);
