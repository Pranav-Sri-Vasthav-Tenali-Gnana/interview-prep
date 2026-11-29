// Syllabus comes from the decrypted data (globalThis.PREP), set by boot.js after sign-in.
export const MODULES = globalThis.PREP.modules;
export const LESSONS = [];
MODULES.forEach((m, mi) => m.ls.forEach(([id, t, sub], li) => LESSONS.push({ id, t, sub, m, mi, li })));
export const byId = Object.fromEntries(LESSONS.map(l => [l.id, l]));
export const files = m => m.f || [m.id];
