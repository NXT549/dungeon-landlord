/** Small words and figures for the sentences the rules answer with. */
export const num = (n: number): string => {
  const [whole, part] = String(n).split('.');
  return whole!.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (part ? `.${part}` : '');
};
/** A name in the middle of a sentence. */
export const lower = (s: string): string => s.charAt(0).toLowerCase() + s.slice(1);
export const plural = (n: number, one: string, many = `${one}s`): string => `${num(n)} ${n === 1 ? one : many}`;
export const percent = (n: number): string => `${Math.round(n * 100)}%`;
