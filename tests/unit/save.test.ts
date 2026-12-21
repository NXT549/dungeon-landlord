import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { B } from '../../src/data';
import { dispatch } from '../../src/sim/actions';
import { SAVE_VERSION, attach, newGame } from '../../src/sim/create';
import { CODE_PREFIX, exportCode, importCode, migrate, pack, unpack } from '../../src/sim/save';
import { step } from '../../src/sim/step';
import { play } from './helpers';

const v1 = (): unknown => JSON.parse(readFileSync(new URL('../fixtures/save-v1.json', import.meta.url), 'utf8'));

describe('saves', () => {
  it('round-trip exactly, and play on identically afterwards', () => {
    const sim = newGame(21);
    play(sim, 15);
    const text = pack(sim.s, 1234);
    const loaded = unpack(text);
    expect(loaded.savedAt).toBe(1234);
    expect(loaded.from).toBe(SAVE_VERSION);
    expect(JSON.stringify(loaded.state)).toBe(JSON.stringify(sim.s));

    const copy = attach(loaded.state);
    step(sim, 3000);
    step(copy, 3000);
    expect(JSON.stringify(copy.s)).toBe(JSON.stringify(sim.s));
  });

  it('export codes are compact and import back', () => {
    const sim = newGame(22);
    play(sim, 10);
    const code = exportCode(sim.s, 99);
    expect(code.startsWith(CODE_PREFIX)).toBe(true);
    expect(code.length).toBeLessThan(pack(sim.s, 99).length);
    // People paste codes with line breaks in them.
    const pasted = code.replace(/(.{60})/g, '$1\n');
    expect(JSON.stringify(importCode(pasted).state)).toBe(JSON.stringify(sim.s));
  });

  it('migrate a version 1 save to the current version', () => {
    const loaded = migrate(v1());
    expect(loaded.from).toBe(1);
    const s = loaded.state;
    expect(s.v).toBe(SAVE_VERSION);
    // v1 -> v2: the renamed goal.
    expect(s.run.goals).toContain('fame14');
    expect(s.run.goals).not.toContain('fame18');
    // v2 -> v3: per-floor raid counts.
    expect(s.run.stats['raids.f1']).toBe(s.run.stats.raids);
    expect(s.run.stats['raids.f2']).toBeGreaterThan(0);

    // And it plays.
    const sim = attach(s);
    const raids = s.run.stats.raids ?? 0;
    dispatch(sim, { do: 'autoGates', on: true });
    step(sim, 5 * 60 * B.TPS);
    expect(sim.s.run.stats.raids ?? 0).toBeGreaterThan(raids);
  });

  it('fill in fields that an older save never had', () => {
    const raw = v1() as { state: { run: Record<string, unknown>; meta: Record<string, unknown> } };
    delete raw.state.run.boosts;
    delete raw.state.run.staffOff;
    delete (raw.state.run.legend as Record<string, unknown>).appeals;
    delete raw.state.meta.keepsake;
    const s = migrate(raw).state;
    expect(s.run.boosts).toEqual([]);
    expect(s.run.staffOff).toEqual([]);
    expect(s.run.legend.appeals).toBe(0);
    expect(s.meta.keepsake).toEqual({ tenant: null, gear: [] });
  });

  it('refuse things that are not saves, with a reason a player can read', () => {
    expect(() => unpack('not json')).toThrow('damaged');
    expect(() => importCode('hello')).toThrow('doesn’t look like');
    expect(() => importCode(`${CODE_PREFIX}AAAA`)).toThrow();
    expect(() => migrate({ game: 'other', v: 1, state: {} })).toThrow('different game');
    const future = { ...(v1() as object), v: SAVE_VERSION + 1 };
    expect(() => migrate(future)).toThrow('newer version');
    expect(() => migrate({ game: 'dungeon-landlord', v: SAVE_VERSION, state: { run: 1 } })).toThrow('damaged');
  });
});
