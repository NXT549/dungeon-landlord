/**
 * Open dialogs, newest last. Escape closes the top one, and keyboard shortcuts stay quiet while any dialog is open,
 * whether the interface opened it (settings, confirm) or the game did (a messenger who wants an answer).
 */
const stack: { close?: () => void }[] = [];

export function pushModal(entry: { close?: () => void }): () => void {
  stack.push(entry);
  return () => {
    const i = stack.lastIndexOf(entry);
    if (i >= 0) stack.splice(i, 1);
  };
}

export const anyModal = (): boolean => stack.length > 0;
export const isTop = (entry: { close?: () => void }): boolean => stack.at(-1) === entry;

/** Closes the top dialog if it can be closed. Returns true if a dialog was open, closable or not. */
export function closeTopModal(): boolean {
  const top = stack[stack.length - 1];
  if (!top) return false;
  top.close?.();
  return true;
}
