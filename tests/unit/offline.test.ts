import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { onlyForTheWeb, plain, worker } from '../../tools/offline';

// What tools/worker.js does with the copy it keeps, in a browser made of maps. tests/e2e/offline.spec.ts does it in a real one.

const HOME = 'https://games.example/freehold/';
const FILES = ['assets/index-one.js', 'assets/index-one.css', 'assets/jost.woff2'];
const pageOf = (edition: string): string => `<script src="./assets/index-${edition}.js"></script><link href="./assets/index-${edition}.css">`;

type Event = { waitUntil(job: Promise<unknown>): void; respondWith(answer: Promise<Response>): void; request: { method: string; mode: string; url: string } };

/** A worker, with somewhere to keep things, and an internet that does as it's told. */
function browser(files = FILES, page = pageOf('one'), kept = new Map<string, Map<string, Response>>()) {
  const on: Record<string, (event: Event) => void> = {};
  /** What each address answers with. Whatever isn't here isn't there. */
  const internet = new Map<string, () => Response | Promise<Response>>([[HOME, () => new Response(page)], ...files.map((file) => [HOME + file, () => new Response(file)] as const)]);
  const asked: string[] = [];
  const fetch = async (what: string | { url: string }): Promise<Response> => {
    const url = typeof what === 'string' ? what : what.url;
    asked.push(url);
    const answer = internet.get(url);
    if (!answer) throw new TypeError('Failed to fetch');
    return answer();
  };
  const caches = {
    open: async (name: string) => {
      const box = kept.get(name) ?? kept.set(name, new Map()).get(name)!;
      return {
        match: async (url: string) => box.get(url)?.clone(),
        put: async (url: string, answer: Response) => void box.set(url, answer),
        addAll: async (urls: string[]) => {
          const got = await Promise.all(urls.map(async (url) => [url, await fetch(url)] as const));
          if (got.some(([, answer]) => !answer.ok)) throw new TypeError('Request failed');
          for (const [url, answer] of got) box.set(url, answer);
        },
      };
    },
    keys: async () => [...kept.keys()],
    delete: async (name: string) => kept.delete(name),
  };
  const did: string[] = [];
  const self = {
    location: { href: `${HOME}sw.js` },
    addEventListener: (type: string, fn: (event: Event) => void) => void (on[type] = fn),
    skipWaiting: async () => void did.push('took over'),
    clients: { claim: async () => void did.push('claimed') },
  };
  new Function('self', 'caches', 'fetch', worker(page, files))(self, caches, fetch);
  /** Tells it something, and waits for whatever it does about it. */
  const tell = async (type: string, request = { method: 'GET', mode: 'cors', url: HOME }): Promise<Response | 'left alone'> => {
    let answer: Promise<Response> | undefined;
    let job: Promise<unknown> | undefined;
    on[type]!({ waitUntil: (it) => (job = it), respondWith: (it) => (answer = it), request });
    await job;
    return answer ?? 'left alone';
  };
  const visit = (url = HOME) => tell('fetch', { method: 'GET', mode: 'navigate', url });
  const get = (url: string, method = 'GET') => tell('fetch', { method, mode: 'cors', url });
  return { tell, visit, get, internet, asked, kept, did };
}
const text = async (answer: Response | 'left alone'): Promise<string> => (answer === 'left alone' ? answer : answer.text());

describe('the copy that opens without the internet', () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  it('is one of everything, or nothing', async () => {
    const all = browser();
    await all.tell('install');
    const [box] = all.kept.values();
    expect([...box!.keys()].sort()).toEqual([HOME, ...FILES.map((file) => HOME + file)].sort());
    expect(all.did).toEqual(['took over']);

    // A server can be a few minutes behind with the page, and then nothing on it would be here.
    const behind = browser();
    behind.internet.set(HOME, () => new Response(pageOf('nought')));
    await expect(behind.tell('install')).rejects.toThrow('another edition');
    expect(behind.did).toEqual([]);

    const short = browser();
    short.internet.set(HOME + FILES[1], () => new Response('', { status: 404 }));
    await expect(short.tell('install')).rejects.toThrow();
    expect(short.did).toEqual([]);
  });

  it('is only for when nobody answers', async () => {
    const it = browser();
    await it.tell('install');
    it.internet.set(HOME, () => new Response('Today’s page'));
    expect(await text(await it.visit())).toBe('Today’s page');
    expect(await text(await it.visit(`${HOME}index.html`))).toBe(pageOf('one'));
    // Whatever's after the question mark is for the game, and not for whoever's fetching it.
    it.internet.set(`${HOME}?debug=1`, () => new Response('Today’s page, with the back off'));
    expect(await text(await it.visit(`${HOME}?debug=1`))).toBe('Today’s page, with the back off');

    for (const [why, answer] of [
      ['there’s no internet', () => Promise.reject(new TypeError('Failed to fetch'))],
      ['it isn’t there any more', () => new Response('Not found', { status: 404 })],
      ['they’re having trouble', () => new Response('Sorry', { status: 503 })],
    ] as const) {
      it.internet.set(HOME, answer);
      expect(await text(await it.visit()), why).toBe(pageOf('one'));
    }
  });

  it('comes out when the internet’s there and might as well not be', async () => {
    const it = browser();
    await it.tell('install');
    it.internet.set(HOME, () => new Promise(() => undefined));
    let said = '';
    void it.visit().then(text).then((words) => (said = words));
    await vi.advanceTimersByTimeAsync(2500);
    expect(said).toBe('');
    await vi.advanceTimersByTimeAsync(600);
    expect(said).toBe(pageOf('one'));
  });

  it('follows the game if it moves', async () => {
    const it = browser();
    await it.tell('install');
    // What a browser makes of a redirect that it's been told to leave alone.
    const moved = Object.defineProperties(new Response(), { ok: { value: false }, type: { value: 'opaqueredirect' } });
    it.internet.set(HOME, () => moved);
    expect(await it.visit()).toBe(moved);
  });

  it('answers for its own files and nobody else’s', async () => {
    const it = browser();
    await it.tell('install');
    it.asked.length = 0;
    for (const file of FILES) expect(await text(await it.get(HOME + file))).toBe(file);
    expect(it.asked).toEqual([]);
    // One that's gone missing can still be sent for.
    [...it.kept.values()][0]!.delete(HOME + FILES[0]);
    expect(await text(await it.get(HOME + FILES[0]))).toBe(FILES[0]);
    expect(it.asked).toEqual([HOME + FILES[0]]);

    for (const url of ['https://games.example/another/', 'https://elsewhere.example/freehold/', `${HOME}assets/index-two.js`, `${HOME}icon-192.png`]) expect(await it.get(url), url).toBe('left alone');
    expect(await it.visit(`${HOME}icon-512.png`)).toBe('left alone');
    expect(await it.get(HOME + FILES[0], 'POST')).toBe('left alone');
  });

  it('gives way to the next, and leaves other people’s alone', async () => {
    const one = browser();
    await one.tell('install');
    one.kept.set('another-game', new Map());
    const next = browser(['assets/index-two.js', 'assets/index-two.css', 'assets/jost.woff2'], pageOf('two'), one.kept);
    await next.tell('install');
    // Until it's all here, and the old one's been told, there are two of them.
    expect(next.kept.size).toBe(3);
    await next.tell('activate');
    expect([...next.kept.keys()]).toHaveLength(2);
    expect([...next.kept.keys()]).toContain('another-game');
    next.internet.clear();
    expect(await text(await next.visit())).toBe(pageOf('two'));
    expect(next.did).toEqual(['took over', 'claimed']);
  });

  it('has a name for each edition, and only one', () => {
    const nameOf = (code: string): string => /EDITION = (".*?")/.exec(code)![1]!;
    expect(nameOf(worker(pageOf('one'), FILES))).toBe(nameOf(worker(pageOf('one'), [...FILES].reverse())));
    expect(nameOf(worker(pageOf('one'), FILES))).not.toBe(nameOf(worker(pageOf('two'), FILES)));
    expect(nameOf(worker(pageOf('one'), FILES))).not.toBe(nameOf(worker(pageOf('one'), FILES.slice(1))));
  });
});

it('leaves all of it out of the Windows program', () => {
  const page = '<head>\n    <link rel="stylesheet" href="./a.css">\n    <link rel="manifest" href="./manifest.webmanifest">\n    <link rel="apple-touch-icon" href="./icon-apple.png">\n  </head>';
  expect(plain(page)).toBe('<head>\n    <link rel="stylesheet" href="./a.css">\n  </head>');
  expect(['index.html', 'sw.js', 'manifest.webmanifest', 'icon-192.png', 'icon-apple.png', 'assets/index-one.js', 'assets/jost.woff2'].filter(onlyForTheWeb)).toEqual([
    'sw.js', 'manifest.webmanifest', 'icon-192.png', 'icon-apple.png',
  ]);
});
