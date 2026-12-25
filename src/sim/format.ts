/** Small words and figures for the sentences the rules answer with. */
export const num = (n: number): string => {
  const [whole, part] = String(n).split('.');
  return whole!.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (part ? `.${part}` : '');
};
/** A name in the middle of a sentence, and something at the start of one. */
export const upper = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);
export const lower = (s: string): string => s.charAt(0).toLowerCase() + s.slice(1);
/** The same for a proper one: "the Abbey", but "Bardolf & Sons". */
export const the = (s: string): string => s.replace(/^The /, 'the ');
export const plural = (n: number, one: string, many = `${one}s`): string => `${num(n)} ${n === 1 ? one : many}`;
/** "a village", "an iron mine". */
export const an = (words: string): string => `${/^[aeiou]/i.test(words) ? 'an' : 'a'} ${words}`;
/** "a, b and c". */
export const listed = (list: readonly string[], last = 'and'): string => (list.length > 1 ? `${list.slice(0, -1).join(', ')} ${last} ${list.at(-1)}` : (list[0] ?? ''));
export const percent = (n: number): string => `${Math.round(n * 100)}%`;
/** How much something goes up or down by, sign and all. */
export const change = (n: number): string => (n < 0 ? `−${num(-n)}` : `+${num(n)}`);
