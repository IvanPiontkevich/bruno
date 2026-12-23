export const createDiffWorker = () => new Worker(new URL('./diffWorker.js', import.meta.url), { type: 'module' });
