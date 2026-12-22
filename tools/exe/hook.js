// Added to the game's page by the Windows launcher (tools/exe/Launcher.cs), and only there: the web
// build never sees it. It runs before the game's own script, which is a deferred module.
(() => {
  // The game keeps an offline copy of itself wherever it has a manifest. Here the launcher is the server, and the
  // page holds the save copy, so an old page must never be kept.
  document.querySelector('link[rel="manifest"]')?.remove();

  // Each window keeps one quiet connection open, so the launcher knows when the last one has closed.
  try {
    new EventSource('__session');
  } catch {
    // No EventSource: the launcher quits after its idle timeout instead.
  }

  // The launcher keeps a copy of everything the game stores. localStorage belongs to an address, port
  // included, so a new port or a lost browser profile would otherwise lose the game. localStorage stays
  // the real save: the copy only wins when it's newer. The launcher writes the copy in here.
  const copy = /*COPY*/null;
  const STAMP = '__launcher.at';
  let store = null;
  try {
    store = localStorage;
  } catch {
    // Storage turned off: the game copes with that on its own, and there's nothing to copy.
  }
  if (store) {
    const proto = Storage.prototype;
    const { setItem, removeItem, clear } = proto;
    const keys = () => {
      const out = [];
      for (let i = 0; i < store.length; i++) {
        const key = store.key(i);
        if (key !== null && key !== STAMP) out.push(key);
      }
      return out;
    };
    const send = (at) => {
      const data = {};
      for (const key of keys()) data[key] = store.getItem(key);
      const body = new TextEncoder().encode(JSON.stringify(data));
      // keepalive gets the last save out of a closing window, but only up to 64 KB.
      fetch(`__save?at=${at}`, { method: 'POST', body, keepalive: body.length < 60_000 }).catch(() => {});
    };
    const copyAt = copy ? copy.at : 0;
    let stamp = Number(store.getItem(STAMP)) || 0;
    try {
      if (copy && copy.at > stamp) {
        const data = JSON.parse(copy.text);
        for (const key of keys()) removeItem.call(store, key);
        for (const key of Object.keys(data)) setItem.call(store, key, String(data[key]));
        stamp = copy.at;
        setItem.call(store, STAMP, String(stamp));
      } else if (stamp > copyAt || (stamp === 0 && keys().length > 0)) {
        // This browser has something newer than the launcher's copy, so bring the copy up to date.
        if (stamp === 0) {
          stamp = Date.now();
          setItem.call(store, STAMP, String(stamp));
        }
        send(stamp);
      }
    } catch {
      // A damaged copy or a full store: carry on with what this browser has.
    }

    let queued = false;
    const changed = () => {
      if (queued) return;
      queued = true;
      // One copy per burst of writes: the game writes its backup and its save together.
      queueMicrotask(() => {
        queued = false;
        stamp = Math.max(Date.now(), stamp + 1, copyAt + 1);
        try {
          setItem.call(store, STAMP, String(stamp));
        } catch {
          // Full: the copy still goes out, and the next write tries the stamp again.
        }
        send(stamp);
      });
    };
    proto.setItem = function (key, value) {
      setItem.call(this, key, value);
      if (this === store && key !== STAMP) changed();
    };
    proto.removeItem = function (key) {
      removeItem.call(this, key);
      if (this === store && key !== STAMP) changed();
    };
    proto.clear = function () {
      clear.call(this);
      if (this === store) changed();
    };
  }

  // `DungeonLandlord.exe --self-test` opens the page with #self-test in a hidden browser: start a new
  // game, wait for it to draw (narrow windows open on the inn, wide ones show the map too), and tell the launcher how it went.
  if (location.hash === '#self-test') {
    const problems = [];
    addEventListener('error', (e) => problems.push(String(e.message)));
    addEventListener('unhandledrejection', (e) => problems.push(String(e.reason)));
    const started = Date.now();
    let clicked = 0;
    let timer = 0;
    const report = (ok, what) => {
      clearInterval(timer);
      fetch(`__ready?ok=${ok ? 1 : 0}&what=${encodeURIComponent(what)}`).catch(() => {});
    };
    timer = setInterval(() => {
      if (problems.length > 0) return report(false, problems.join(' | '));
      if (Date.now() - started > 45_000) return report(false, clicked ? 'the game screen never appeared' : 'the title screen never appeared');
      if (!clicked) {
        const button = [...document.querySelectorAll('button')].find((b) => b.textContent.trim() === 'New game');
        if (button) {
          button.click();
          clicked = Date.now();
        }
      } else if (document.querySelector('.map svg, .biz') && Date.now() - clicked > 3000) {
        report(true, 'started a new game');
      }
    }, 250);
  }
})();
