/** Unique tag per run, so our data is recognisable on a shared public service. */
export const runTag = () => `QA${Date.now().toString(36).toUpperCase()}${Math.floor(Math.random() * 1000)}`;
