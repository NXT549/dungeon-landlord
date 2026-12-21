/**
 * The dungeon map: one floor in cross-section, the street above it, and everyone in it. It reads the
 * sim every frame and turns SimEvents into effects. It never changes game state: taps go to
 * `mapInput`, which the interface wires to actions.
 */
import Phaser from 'phaser';
import { B, ZONES, fixtureDef, itemDef } from '../data';
import { game } from '../app/game';
import { reducedMotion } from '../app/settings';
import { ui } from '../app/store';
import { CELLS, NEAR, entranceOf, exitOf, xOf, yOf } from '../sim/grid';
import { buildCost, digCost, hasPile, whyNotBuild, whyNotDig } from '../sim/rooms';
import { num } from '../sim/format';
import { onDuty } from '../sim/staff';
import type { Hero, Party, Room, Sim, SimEvent, Tenant } from '../sim/types';
import { CH, CUT_PAD, FEET, FLOOR_H, FW, OVERRIDES, RES, ROOM_H, ROOM_W, STREET_H, art, fixtureSprite, floorOrigin } from './art';
import { noise } from './art/draw';

export const MAP_W = ROOM_W * B.W;
export const MAP_H = STREET_H + ROOM_H * B.H;

/** Set by the interface. The map only reports where the player tapped. */
export const mapInput = {
  tap: (_cell: number): void => {},
  gate: (): void => {},
};

const GATE_X = 70;
const HERO_H = 50;
const TENANT_H = 62;
const FONT = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';

const cellX = (c: number): number => xOf(c) * ROOM_W;
const cellY = (c: number): number => STREET_H + yOf(c) * ROOM_H;
const floorY = (c: number): number => cellY(c) + ROOM_H - FLOOR_H + 1;
const centerX = (c: number): number => cellX(c) + ROOM_W / 2;

interface RoomView {
  bg: Phaser.GameObjects.Image;
  fix: Phaser.GameObjects.Image;
  pile: Phaser.GameObjects.Image;
  bag: Phaser.GameObjects.Image;
  door: Phaser.GameObjects.Image;
  sig: string;
}

interface Actor {
  img: Phaser.GameObjects.Image;
  shadow: Phaser.GameObjects.Image;
  seen: boolean;
  /** Short lunge when attacking, in map pixels, decaying. */
  lunge: number;
  x: number;
  y: number;
  dir: 1 | -1;
}

type FloatKind = 'hurt' | 'tenantHurt' | 'heal' | 'gold' | 'fame' | 'bad' | 'crit';
const FLOAT_COLOUR: Record<FloatKind, string> = {
  hurt: '#ff7a6e',
  tenantHurt: '#ffd27a',
  heal: '#86f29a',
  gold: '#ffd54a',
  fame: '#e0b8ff',
  bad: '#ff9a9a',
  crit: '#ff4a3a',
};

export class DungeonScene extends Phaser.Scene {
  private readonly zoom: number;
  private rooms: RoomView[] = [];
  private shownFloor = -1;
  private shownZone = -1;
  private layoutSig = '';
  private walls!: Phaser.GameObjects.Graphics;
  /** Arches and ladders, rebuilt whenever rooms are dug. */
  private passages: Phaser.GameObjects.Image[] = [];
  private overlay!: Phaser.GameObjects.Graphics;
  private bars!: Phaser.GameObjects.Graphics;
  private gate!: Phaser.GameObjects.Image;
  private gateHint!: Phaser.GameObjects.Container;
  private hoverLabel!: Phaser.GameObjects.Text;
  private ghost!: Phaser.GameObjects.Image;
  private heroes = new Map<number, Actor>();
  private tenants = new Map<number, Actor>();
  private zzz = new Map<number, Phaser.GameObjects.Image>();
  private moods = new Map<number, Phaser.GameObjects.Image>();
  private queue: Phaser.GameObjects.Image[] = [];
  private floats: Phaser.GameObjects.Text[] = [];
  private bubbles: Phaser.GameObjects.Text[] = [];
  private sprites: Phaser.GameObjects.Image[] = [];
  private pending: SimEvent[] = [];
  private unsubscribe: (() => void) | null = null;

  constructor(zoom: number) {
    super('dungeon');
    this.zoom = zoom;
  }

  preload(): void {
    for (const [id, url] of Object.entries(OVERRIDES)) this.load.image(id, url);
  }

  create(): void {
    const cam = this.cameras.main;
    cam.setZoom(this.zoom);
    cam.centerOn(MAP_W / 2, MAP_H / 2);
    cam.setBackgroundColor('#1a1420');

    this.add.image(0, 0, this.tex(`street.${MAP_W}`)).setOrigin(0, 0).setScale(1 / RES).setDepth(0);
    this.gate = this.add.image(GATE_X, STREET_H - 2, this.tex('gate.open')).setOrigin(0.5, 1).setScale(1 / RES).setDepth(3);
    // In the sky above the queue, clear of the gate's sign.
    this.gateHint = this.speech(GATE_X + 66, 7, 'Tap to let them in').setDepth(20).setVisible(false);

    for (let c = 0; c < CELLS; c++) {
      const x = cellX(c);
      const y = cellY(c);
      this.rooms.push({
        bg: this.add.image(x, y, this.tex('rock.0.0')).setOrigin(0, 0).setScale(1 / RES).setDepth(1),
        fix: this.add.image(centerX(c), floorY(c), this.tex('fx.coin')).setDepth(3).setVisible(false),
        pile: this.add.image(x + 30, floorY(c) - 2, this.tex('fx.pile')).setOrigin(0.5, 1).setScale(1 / RES).setDepth(5).setVisible(false),
        bag: this.add.image(x + 54, floorY(c) - 2, this.tex('fx.bag')).setOrigin(0.5, 1).setScale(1 / RES).setDepth(5).setVisible(false),
        door: this.add.image(x, y, this.tex('fx.coin')).setDepth(2).setVisible(false),
        sig: '',
      });
    }
    this.walls = this.add.graphics().setDepth(2);
    this.overlay = this.add.graphics().setDepth(12);
    this.bars = this.add.graphics().setDepth(13);
    this.ghost = this.add.image(0, 0, this.tex('fx.coin')).setDepth(11).setVisible(false).setAlpha(0.55);
    this.hoverLabel = this.text(0, 0, '', 13, '#fff4de').setDepth(21).setVisible(false).setOrigin(0.5, 1);

    this.input.on('pointermove', (p: Phaser.Input.Pointer) => {
      ui.hover = this.cellAt(p.worldX, p.worldY);
    });
    this.input.on('pointerout', () => {
      ui.hover = -1;
    });
    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => {
      if (p.worldY < STREET_H) {
        if (Math.abs(p.worldX - GATE_X) < 60) mapInput.gate();
        return;
      }
      const cell = this.cellAt(p.worldX, p.worldY);
      if (cell >= 0) mapInput.tap(cell);
    });

    this.unsubscribe = game.onEvents((events) => {
      for (const e of events) this.pending.push(e);
      // A long frame can pile up a lot. The map only needs the recent ones.
      if (this.pending.length > 400) this.pending.splice(0, this.pending.length - 400);
    });
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.unsubscribe?.());
    this.events.once(Phaser.Scenes.Events.DESTROY, () => this.unsubscribe?.());
  }

  // -------------------------------------------------------------------------------------------
  // Helpers
  // -------------------------------------------------------------------------------------------

  /** Makes sure a sprite's texture exists, drawing it the first time. */
  private tex(id: string): string {
    if (!this.textures.exists(id)) this.textures.addCanvas(id, art(id));
    return id;
  }

  private text(x: number, y: number, s: string, size: number, color: string): Phaser.GameObjects.Text {
    return this.add.text(x, y, s, {
      fontFamily: FONT,
      fontSize: `${size}px`,
      fontStyle: 'bold',
      color,
      stroke: '#241a26',
      strokeThickness: 4,
      resolution: this.zoom,
    });
  }

  /** A paper speech bubble with its tail towards whoever is on the left. */
  private speech(x: number, y: number, s: string): Phaser.GameObjects.Container {
    const label = this.add.text(10, 5, s, { fontFamily: FONT, fontSize: '13px', fontStyle: 'bold', color: '#241a26', resolution: this.zoom });
    const w = label.width + 20;
    const h = label.height + 10;
    const paper = this.add.graphics();
    paper.fillStyle(0xfff4de, 1);
    paper.lineStyle(2, 0x241a26, 1);
    paper.fillRoundedRect(0, 0, w, h, 9);
    paper.strokeRoundedRect(0, 0, w, h, 9);
    paper.fillTriangle(2, h - 13, 2, h - 4, -10, h + 3);
    paper.lineBetween(1, h - 13, -10, h + 3);
    paper.lineBetween(-10, h + 3, 8, h - 1);
    return this.add.container(x, y, [paper, label]);
  }

  private cellAt(x: number, y: number): number {
    if (y < STREET_H || y >= MAP_H || x < 0 || x >= MAP_W) return -1;
    return Math.floor((y - STREET_H) / ROOM_H) * B.W + Math.floor(x / ROOM_W);
  }

  private calm(): boolean {
    return reducedMotion(game.settings);
  }

  /** Places a creature sprite so its feet are at (x, y) and it is `height` map pixels tall. */
  private creature(img: Phaser.GameObjects.Image, id: string, height: number): void {
    const key = OVERRIDES[id] && this.textures.exists(id) ? id : this.tex(id);
    if (img.texture.key !== key) img.setTexture(key);
    if (OVERRIDES[id]) {
      img.setOrigin(0.5, 1);
      img.setScale(height / img.height);
    } else {
      // Drawn sprites carry a paper border of CUT_PAD pixels; the feet are at FEET of a CH-tall canvas.
      const size = (img.height - 2 * CUT_PAD) / (CH * RES);
      img.setOrigin(0.5, (FEET * size * RES + CUT_PAD) / img.height);
      img.setScale(height / CH / RES);
    }
  }

  // -------------------------------------------------------------------------------------------
  // Frame
  // -------------------------------------------------------------------------------------------

  override update(time: number): void {
    const sim = game.sim;
    if (!sim) return;
    const run = sim.s.run;
    const floorIndex = Math.min(Math.max(0, ui.floor), run.floors.length - 1);
    const now = sim.s.tick + game.frac;

    this.drawRooms(sim, floorIndex);
    this.drawStreet(sim, time);
    for (const a of this.heroes.values()) a.seen = false;
    for (const a of this.tenants.values()) a.seen = false;
    this.drawTenants(sim, floorIndex, time);
    this.drawParties(sim, floorIndex, now, time);
    this.reap(this.heroes);
    this.reap(this.tenants, true);
    this.drawBars(sim, floorIndex);
    this.drawOverlay(sim, floorIndex, time);
    this.play(floorIndex);
  }

  private reap(actors: Map<number, Actor>, tenants = false): void {
    for (const [id, a] of actors) {
      if (a.seen) continue;
      a.img.destroy();
      a.shadow.destroy();
      actors.delete(id);
      if (tenants) {
        this.zzz.get(id)?.destroy();
        this.zzz.delete(id);
        this.moods.get(id)?.destroy();
        this.moods.delete(id);
      }
    }
  }

  // -------------------------------------------------------------------------------------------
  // Rooms
  // -------------------------------------------------------------------------------------------

  private drawRooms(sim: Sim, floorIndex: number): void {
    const floor = sim.s.run.floors[floorIndex]!;
    const zone = floor.zone;
    const changedFloor = floorIndex !== this.shownFloor || zone !== this.shownZone;
    if (changedFloor) {
      this.shownFloor = floorIndex;
      this.shownZone = zone;
      for (const r of this.rooms) r.sig = '';
      for (const a of this.heroes.values()) a.seen = false;
      this.reap(this.heroes);
    }
    const entrance = entranceOf(zone);
    const exit = exitOf(zone);
    let layout = `${floorIndex}|${zone}|`;
    for (let c = 0; c < CELLS; c++) {
      const room = floor.rooms[c]!;
      layout += room.dug ? '1' : '0';
      const view = this.rooms[c]!;
      const spent = this.spent(room);
      const sig = `${zone}|${room.dug}|${room.fix}|${room.lvl}|${room.on}|${spent}|${room.flood > 0}`;
      if (sig !== view.sig) {
        view.sig = sig;
        const variant = (c * 7 + zone) % 4;
        view.bg.setTexture(this.tex(room.dug ? `room.${zone}.${variant}` : `rock.${zone}.${c % 3}`));
        if (room.fix) {
          const def = fixtureDef(room.fix);
          const id = fixtureSprite(room.fix, spent, room.lvl);
          const key = OVERRIDES[`fix.${room.fix}`] && this.textures.exists(`fix.${room.fix}`) ? `fix.${room.fix}` : this.tex(id);
          view.fix.setTexture(key).setVisible(true);
          if (key === id) view.fix.setOrigin(0.5, floorOrigin(view.fix.height)).setScale(1 / RES);
          else view.fix.setOrigin(0.5, 1).setScale(FW / view.fix.width);
          // Lairs sit to the left so the tenant can stand in front.
          view.fix.x = centerX(c) + (def.kind === 'lair' ? -24 : 0);
          view.fix.y = floorY(c);
          view.fix.setAlpha(room.on ? 1 : 0.45);
        } else view.fix.setVisible(false);
        if (room.dug && (c === entrance || c === exit)) {
          const isLift = c === entrance;
          const mirror = ZONES[zone]!.mirror;
          const left = isLift !== mirror;
          // The stairs have a mirrored drawing for the left-hand wall, unless a PNG replaces them.
          const id = isLift ? `lift.${zone}` : OVERRIDES[`stairs.${zone}`] || !left ? `stairs.${zone}` : `stairs.${zone}.l`;
          view.door.setTexture(this.tex(id)).setVisible(true).setScale(1 / RES);
          view.door.setOrigin(left ? 0 : 1, 1);
          // The right-hand door stands clear of the ladder, which runs down the right of every column.
          view.door.x = left ? cellX(c) + 15 : cellX(c) + ROOM_W - 50;
          view.door.y = floorY(c);
        } else view.door.setVisible(false);
      }
      view.pile.setVisible(room.pile > 0 || room.pileRent > 0);
      view.bag.setVisible(room.drops.length > 0);
    }
    if (layout !== this.layoutSig) {
      this.layoutSig = layout;
      this.drawWalls(sim, floorIndex);
    }
  }

  private spent(room: Room): boolean {
    if (!room.fix) return false;
    const def = fixtureDef(room.fix);
    if (def.kind === 'trap') return room.charges <= 0;
    if (def.kind === 'bait') return !room.full;
    return false;
  }

  /** Arches between neighbouring rooms, ladders between floors of rooms, and the rough rock edges. */
  private drawWalls(sim: Sim, floorIndex: number): void {
    const floor = sim.s.run.floors[floorIndex]!;
    const g = this.walls;
    const pal = ZONES[floor.zone]!.palette;
    const dark = Phaser.Display.Color.HexStringToColor(pal.wallDark).color;
    const light = Phaser.Display.Color.HexStringToColor(pal.wallLight).color;
    const rock = Phaser.Display.Color.HexStringToColor(pal.rockDark).color;
    g.clear();
    for (const p of this.passages) p.destroy();
    this.passages = [];
    const passage = (id: string, x: number, y: number, depth: number, originX: number, originY: number): void => {
      this.passages.push(this.add.image(x, y, this.tex(id)).setOrigin(originX, originY).setScale(1 / RES).setDepth(depth));
    };
    for (let c = 0; c < CELLS; c++) {
      if (!floor.rooms[c]!.dug) continue;
      const x = cellX(c);
      const y = cellY(c);
      const col = xOf(c);
      const row = yOf(c);
      const open = (there: boolean, n: number): boolean => there && NEAR[c]!.includes(n) && floor.rooms[n]!.dug;
      if (open(col < B.W - 1, c + 1)) {
        // The wall between this room and the one to the right, with an arch through it.
        g.fillStyle(dark, 1);
        g.fillRect(x + ROOM_W - 5, y, 10, ROOM_H - FLOOR_H - 68);
        g.fillStyle(light, 1);
        g.fillRect(x + ROOM_W - 5, y, 2, ROOM_H - FLOOR_H - 68);
        passage(`arch.${floor.zone}`, x + ROOM_W, floorY(c), 2.2, 0.5, 1);
      } else this.lip(x + ROOM_W, y, 0, 1, -1, 0, ROOM_H, c * 4 + 1, rock);
      if (!open(col > 0, c - 1)) this.lip(x, y, 0, 1, 1, 0, ROOM_H, c * 4 + 2, rock);
      if (!open(row > 0, c - B.W)) this.lip(x, y, 1, 0, 0, 1, ROOM_W, c * 4 + 3, rock);
      // A ladder down through the floor, or solid ground.
      if (open(row < B.H - 1, c + B.W)) passage('ladder', x + ROOM_W - 34, floorY(c) - 30, 2.5, 19 / 46, 0);
      else {
        g.fillStyle(rock, 1);
        g.fillRect(x, y + ROOM_H - 3, ROOM_W, 3);
      }
    }
  }

  /**
   * A ragged edge of rock along one side of a room: it starts at (x, y), runs `length` along (ax, ay)
   * and bites in by a few pixels along (ix, iy).
   */
  private lip(x: number, y: number, ax: number, ay: number, ix: number, iy: number, length: number, seed: number, color: number): void {
    const g = this.walls;
    const rnd = noise(seed * 7919 + 11);
    const edge: Phaser.Math.Vector2[] = [];
    for (let t = 0; t <= length; ) {
      const deep = t === 0 || t >= length ? 5 : 3 + rnd() * 6;
      edge.push(new Phaser.Math.Vector2(x + ax * t + ix * deep, y + ay * t + iy * deep));
      if (t >= length) break;
      t = Math.min(length, t + 9 + rnd() * 13);
    }
    const back = [new Phaser.Math.Vector2(x + ax * length, y + ay * length), new Phaser.Math.Vector2(x, y)];
    g.fillStyle(color, 1);
    g.fillPoints([...edge, ...back], true);
    g.lineStyle(2, 0x241a26, 1);
    g.strokePoints(edge, false);
  }

  // -------------------------------------------------------------------------------------------
  // The street and the queue
  // -------------------------------------------------------------------------------------------

  private drawStreet(sim: Sim, time: number): void {
    const run = sim.s.run;
    const auto = onDuty(sim, 'gates');
    const key = auto ? 'gate.open' : 'gate.closed';
    if (this.gate.texture.key !== key) this.gate.setTexture(this.tex(key));
    // Only until the player has plainly got the idea.
    const hint = !auto && run.queue.length > 0 && (run.stats['raids'] ?? 0) < 3;
    this.gateHint.setVisible(hint);
    // It bobs rather than fades, so it can always be read.
    if (hint) this.gateHint.setY(7 + (this.calm() ? 0 : Math.sin(time / 250) * 2.5));

    let i = 0;
    let x = GATE_X + 70;
    for (const p of run.queue) {
      for (const h of p.heroes) {
        if (x > MAP_W - 20) break;
        const img = (this.queue[i] ??= this.add.image(0, 0, this.tex('fx.coin')).setDepth(4));
        img.setVisible(true);
        this.creature(img, `hero.${h.cls}`, 34);
        img.setPosition(x, STREET_H - 6 - (this.calm() ? 0 : Math.abs(Math.sin(time / 300 + i)) * 1.5));
        img.setFlipX(true);
        x += 17;
        i++;
      }
      x += 12;
    }
    for (; i < this.queue.length; i++) this.queue[i]!.setVisible(false);
  }

  // -------------------------------------------------------------------------------------------
  // Tenants
  // -------------------------------------------------------------------------------------------

  private actor(map: Map<number, Actor>, id: number, depth: number): Actor {
    let a = map.get(id);
    if (!a) {
      a = {
        img: this.add.image(0, 0, this.tex('fx.coin')).setDepth(depth),
        shadow: this.add.image(0, 0, this.tex('fx.shadow')).setDepth(depth - 0.5).setScale(1 / RES),
        seen: true,
        lunge: 0,
        x: 0,
        y: 0,
        dir: 1,
      };
      map.set(id, a);
    }
    a.seen = true;
    return a;
  }

  private drawTenants(sim: Sim, floorIndex: number, time: number): void {
    const run = sim.s.run;
    for (const t of run.tenants) {
      if (t.floor !== floorIndex) continue;
      const a = this.actor(this.tenants, t.id, 7);
      const fighting = t.fight > 0 ? run.parties.find((p) => p.id === t.fight) : undefined;
      let cell = t.cell;
      let x = centerX(cell) + 40;
      if (fighting && fighting.floor === floorIndex) {
        cell = fighting.cell;
        // Squared up to the heroes on the left; neighbours who came to help stand behind.
        x = cellX(cell) + (cell === t.cell ? 148 : 172);
      }
      const y = floorY(cell);
      const ko = t.ko > 0;
      this.creature(a.img, `tenant.${t.species}`, TENANT_H);
      // Flat on their back until they've recovered.
      a.img.setAngle(ko ? -90 : 0);
      a.dir = fighting ? -1 : 1;
      a.img.setFlipX(a.dir < 0);
      a.lunge *= 0.82;
      const breathe = ko || this.calm() ? 0 : Math.sin(time / 420 + t.id) * 1.2;
      a.x = x + a.lunge * a.dir;
      a.y = y - (ko ? 12 : 0);
      a.img.setPosition(a.x, a.y + breathe);
      a.shadow.setPosition(x, y + 1);
      // Asleep after a beating.
      let z = this.zzz.get(t.id);
      if (ko) {
        z ??= this.add.image(0, 0, this.tex('fx.zzz')).setScale(1 / RES).setDepth(9);
        this.zzz.set(t.id, z);
        z.setVisible(true).setPosition(x + 16, y - 34 - (this.calm() ? 0 : (time / 40) % 8));
      } else z?.setVisible(false);
      // How they feel about it all.
      const mood = t.notice > 0 ? 'fx.mood.notice' : t.mood >= 60 ? 'fx.mood.2' : t.mood >= 30 ? 'fx.mood.1' : 'fx.mood.0';
      let m = this.moods.get(t.id);
      m ??= this.add.image(0, 0, this.tex(mood)).setScale(1 / RES).setDepth(9);
      this.moods.set(t.id, m);
      if (m.texture.key !== mood) m.setTexture(this.tex(mood));
      m.setVisible(!ko).setPosition(x, y - TENANT_H - 4);
    }
  }

  // -------------------------------------------------------------------------------------------
  // Heroes
  // -------------------------------------------------------------------------------------------

  private partyPosition(p: Party, now: number): { x: number; y: number; dir: 1 | -1; walking: boolean } {
    const here = { x: centerX(p.cell), y: floorY(p.cell) };
    if (p.phase === 'walk' && p.to >= 0) {
      const u = Math.min(1, Math.max(0, (now - p.t0) / Math.max(1, p.t1 - p.t0)));
      const there = { x: centerX(p.to), y: floorY(p.to) };
      if (Math.abs(p.to - p.cell) === B.W) {
        // Down or up the ladder: across to it, then along it.
        const lx = cellX(Math.max(p.cell, p.to) - B.W) + ROOM_W - 34;
        if (u < 0.3) return { x: here.x + (lx - here.x) * (u / 0.3), y: here.y, dir: lx >= here.x ? 1 : -1, walking: true };
        const v = (u - 0.3) / 0.7;
        return { x: lx + (there.x - lx) * Math.max(0, v - 0.6) / 0.4, y: here.y + (there.y - here.y) * Math.min(1, v / 0.6), dir: 1, walking: true };
      }
      return { x: here.x + (there.x - here.x) * u, y: here.y, dir: there.x >= here.x ? 1 : -1, walking: true };
    }
    return { ...here, dir: 1, walking: false };
  }

  private drawParties(sim: Sim, floorIndex: number, now: number, time: number): void {
    for (const p of sim.s.run.parties) {
      if (p.floor !== floorIndex || p.phase === 'gone') continue;
      const pos = this.partyPosition(p, now);
      const alive = p.heroes.filter((h) => h.alive);
      const fight = p.phase === 'fight';
      alive.forEach((h, i) => {
        const a = this.actor(this.heroes, h.id, 8);
        const id = `hero.${h.cls}`;
        const grow = h.cls === 'legend' ? 1 + Math.min(0.35, h.level / 150) : 1;
        this.creature(a.img, id, HERO_H * grow);
        let x: number;
        let dir: 1 | -1;
        if (fight) {
          // The front line nearest the tenant, everyone else queuing behind them.
          x = cellX(p.cell) + 112 - i * 20;
          dir = 1;
        } else {
          x = pos.x - (i - (alive.length - 1) / 2) * 19 * pos.dir;
          dir = pos.dir;
        }
        a.lunge *= 0.8;
        const bob = pos.walking && !this.calm() ? -Math.abs(Math.sin(time / 90 + i * 1.7)) * 3 : 0;
        a.dir = dir;
        a.x = x + a.lunge * dir;
        a.y = pos.y;
        a.img.setFlipX(dir < 0);
        a.img.setPosition(a.x, a.y + bob);
        a.shadow.setPosition(x, pos.y + 1);
      });
    }
  }

  private drawBars(sim: Sim, floorIndex: number): void {
    const g = this.bars;
    g.clear();
    const bar = (x: number, y: number, share: number, color: number): void => {
      g.fillStyle(0x241a26, 0.9);
      g.fillRect(x - 13, y, 26, 5);
      g.fillStyle(color, 1);
      g.fillRect(x - 12, y + 1, 24 * Math.max(0, Math.min(1, share)), 3);
    };
    for (const p of sim.s.run.parties) {
      if (p.floor !== floorIndex) continue;
      for (const h of p.heroes) {
        if (!h.alive || h.hp >= h.maxHp) continue;
        const a = this.heroes.get(h.id);
        if (a) bar(a.x, a.y - HERO_H - 8, h.hp / h.maxHp, h.hp / h.maxHp > 0.5 ? 0x7fd06a : h.hp / h.maxHp > 0.25 ? 0xf0c040 : 0xe0503a);
      }
    }
    for (const t of sim.s.run.tenants) {
      if (t.floor !== floorIndex || t.ko > 0 || t.hp >= t.maxHp) continue;
      const a = this.tenants.get(t.id);
      if (a) bar(a.x, a.y - TENANT_H - 14, t.hp / t.maxHp, 0x6ab0e0);
    }
  }

  // -------------------------------------------------------------------------------------------
  // Selection, build previews and warnings
  // -------------------------------------------------------------------------------------------

  private drawOverlay(sim: Sim, floorIndex: number, time: number): void {
    const g = this.overlay;
    g.clear();
    const floor = sim.s.run.floors[floorIndex]!;
    // Warnings drawn on rooms that need attention: a spent trap or an empty chest.
    for (let c = 0; c < CELLS; c++) {
      const room = floor.rooms[c]!;
      if (!room.fix) continue;
      if (!room.on) {
        g.fillStyle(0x000000, 0.25);
        g.fillRect(cellX(c), cellY(c), ROOM_W, ROOM_H);
      }
      if (this.spent(room) && room.on) {
        const pulse = this.calm() ? 1 : 0.6 + 0.4 * Math.sin(time / 200);
        g.fillStyle(0xe0503a, pulse);
        g.fillTriangle(cellX(c) + ROOM_W - 26, cellY(c) + 30, cellX(c) + ROOM_W - 14, cellY(c) + 8, cellX(c) + ROOM_W - 2, cellY(c) + 30);
        g.fillStyle(0xfff4de, 1);
        g.fillRect(cellX(c) + ROOM_W - 15, cellY(c) + 15, 2, 8);
        g.fillRect(cellX(c) + ROOM_W - 15, cellY(c) + 25, 2, 2);
      }
      // Room level as pips along the top.
      for (let i = 0; i < room.lvl - 1 && i < 9; i++) {
        g.fillStyle(0xffd54a, 1);
        g.fillCircle(cellX(c) + 12 + i * 9, cellY(c) + 10, 3);
        g.lineStyle(1.5, 0x241a26, 1);
        g.strokeCircle(cellX(c) + 12 + i * 9, cellY(c) + 10, 3);
      }
    }
    const sel = ui.cell;
    if (sel >= 0) {
      g.lineStyle(4, 0xffd54a, 1);
      g.strokeRect(cellX(sel) + 2, cellY(sel) + 2, ROOM_W - 4, ROOM_H - 4);
    }
    const hover = ui.hover;
    const tool = ui.tool;
    this.ghost.setVisible(false);
    this.hoverLabel.setVisible(false);
    if (hover < 0) return;
    if (!tool) {
      if (hover !== sel) {
        g.lineStyle(2, 0xfff4de, 0.6);
        g.strokeRect(cellX(hover) + 2, cellY(hover) + 2, ROOM_W - 4, ROOM_H - 4);
      }
      if (hasPile(floor.rooms[hover]!)) this.label(hover, 'Tap to collect', true);
      return;
    }
    let why = '';
    let cost = 0;
    if (tool.kind === 'dig') {
      why = whyNotDig(sim, floorIndex, hover);
      cost = digCost(sim, floorIndex);
    } else if (tool.kind === 'build') {
      why = whyNotBuild(sim, floorIndex, hover, tool.fix);
      cost = buildCost(sim, floorIndex, tool.fix);
      const id = fixtureSprite(tool.fix, false, 1);
      this.ghost.setTexture(this.tex(id)).setScale(1 / RES).setVisible(true);
      this.ghost.setOrigin(0.5, floorOrigin(this.ghost.height));
      this.ghost.setPosition(centerX(hover), floorY(hover));
      this.ghost.setAlpha(why ? 0.3 : 0.6);
    } else if (tool.kind === 'move') {
      why = hover === tool.from ? 'Pick another room.' : '';
    }
    g.lineStyle(4, why ? 0xe0503a : 0x7fd06a, 1);
    g.strokeRect(cellX(hover) + 2, cellY(hover) + 2, ROOM_W - 4, ROOM_H - 4);
    this.label(hover, why || (cost > 0 ? `${num(cost, game.settings.numbers)} gold` : ''), !why);
  }

  private label(cell: number, s: string, good: boolean): void {
    if (!s) return;
    this.hoverLabel.setText(s.length > 46 ? `${s.slice(0, 44)}…` : s);
    this.hoverLabel.setColor(good ? '#fff4de' : '#ffb0a0');
    this.hoverLabel.setWordWrapWidth(ROOM_W * 1.3);
    this.hoverLabel.setPosition(Math.min(MAP_W - 90, Math.max(90, centerX(cell))), cellY(cell) + 36);
    this.hoverLabel.setVisible(true);
  }

  // -------------------------------------------------------------------------------------------
  // Effects from events
  // -------------------------------------------------------------------------------------------

  private float(x: number, y: number, s: string, kind: FloatKind, size = 16): void {
    let t = this.floats.find((f) => !f.visible);
    if (!t) {
      if (this.floats.length >= 48) return;
      t = this.text(0, 0, '', size, '#fff');
      t.setDepth(20).setOrigin(0.5, 1);
      this.floats.push(t);
    }
    t.setText(s).setColor(FLOAT_COLOUR[kind]).setFontSize(size).setPosition(x, y).setAlpha(1).setVisible(true);
    this.tweens.add({
      targets: t,
      y: y - (this.calm() ? 18 : 36),
      alpha: 0,
      duration: this.calm() ? 900 : 1100,
      ease: 'Cubic.easeOut',
      onComplete: () => t.setVisible(false),
    });
  }

  private bubble(x: number, y: number, s: string): void {
    let t = this.bubbles.find((b) => !b.visible);
    if (!t) {
      if (this.bubbles.length >= 6) return;
      t = this.add.text(0, 0, '', {
        fontFamily: FONT,
        fontSize: '12px',
        color: '#241a26',
        backgroundColor: '#fff4de',
        padding: { x: 5, y: 3 },
        wordWrap: { width: 150 },
        resolution: this.zoom,
      });
      t.setDepth(19).setOrigin(0.5, 1);
      this.bubbles.push(t);
    }
    t.setText(s).setPosition(Math.min(MAP_W - 80, Math.max(80, x)), y).setAlpha(1).setVisible(true);
    this.tweens.add({ targets: t, alpha: 0, delay: 2200, duration: 400, onComplete: () => t.setVisible(false) });
  }

  private sprite(id: string, x: number, y: number, depth = 18): Phaser.GameObjects.Image {
    let s = this.sprites.find((i) => !i.visible);
    if (!s) {
      s = this.add.image(0, 0, this.tex(id));
      this.sprites.push(s);
    }
    s.setTexture(this.tex(id)).setScale(1 / RES).setOrigin(0.5).setPosition(x, y).setAlpha(1).setAngle(0).setDepth(depth).setVisible(true);
    return s;
  }

  private coins(x: number, y: number, n: number): void {
    const count = this.calm() ? 2 : Math.min(8, 3 + Math.floor(Math.log10(Math.max(1, n)) * 1.5));
    for (let i = 0; i < count; i++) {
      const s = this.sprite('fx.coin', x, y);
      const dx = (Math.random() - 0.5) * 70;
      this.tweens.add({
        targets: s,
        x: x + dx,
        y: y - 30 - Math.random() * 30,
        duration: 260,
        ease: 'Quad.easeOut',
        onComplete: () =>
          this.tweens.add({ targets: s, y: y + 10, alpha: 0, duration: 380, ease: 'Quad.easeIn', onComplete: () => s.setVisible(false) }),
      });
    }
  }

  private flash(cell: number, color: number): void {
    const r = this.add.rectangle(cellX(cell) + ROOM_W / 2, cellY(cell) + ROOM_H / 2, ROOM_W, ROOM_H, color, this.calm() ? 0.15 : 0.35).setDepth(10);
    this.tweens.add({ targets: r, alpha: 0, duration: 300, onComplete: () => r.destroy() });
  }

  private heroAt(id: number): Actor | undefined {
    return this.heroes.get(id);
  }

  private play(floorIndex: number): void {
    const sim = game.sim;
    if (!sim || this.pending.length === 0) return;
    const events = this.pending;
    this.pending = [];
    const style = game.settings.numbers;
    const partyFloor = (id: number): number => sim.s.run.parties.find((p) => p.id === id)?.floor ?? -1;
    let shakes = 0;
    let floats = 0;
    for (const e of events) {
      switch (e.t) {
        case 'hit': {
          if (partyFloor(e.party) !== floorIndex || floats > 24) break;
          floats++;
          const a = e.side === 'hero' ? this.heroAt(e.id) : this.tenants.get(e.id);
          if (!a) break;
          const top = a.y - (e.side === 'hero' ? HERO_H : TENANT_H);
          if (e.how === 'miss') this.float(a.x, top, 'miss', 'bad', 12);
          else if (e.how === 'heal') this.float(a.x, top, `+${num(Math.max(1, Math.round(e.n)), style)}`, 'heal');
          else this.float(a.x, top, num(Math.max(1, Math.round(e.n)), style), e.how === 'crit' ? 'crit' : e.side === 'hero' ? 'hurt' : 'tenantHurt', e.how === 'crit' ? 20 : 15);
          break;
        }
        case 'act': {
          const a = e.side === 'hero' ? this.heroAt(e.id) : this.tenants.get(e.id);
          if (a && !this.calm()) a.lunge = 10;
          break;
        }
        case 'die': {
          if (e.floor !== floorIndex) break;
          const a = this.heroAt(e.id);
          const x = a?.x ?? centerX(e.cell);
          const y = a?.y ?? floorY(e.cell);
          const g = this.sprite('fx.ghost', x, y - 20, 17);
          this.tweens.add({ targets: g, y: y - 80, alpha: 0, duration: this.calm() ? 700 : 1500, ease: 'Sine.easeOut', onComplete: () => g.setVisible(false) });
          this.flash(e.cell, 0xe0503a);
          if (e.big && shakes++ === 0 && !this.calm()) this.cameras.main.shake(260, 0.006);
          break;
        }
        case 'ko': {
          if (e.floor !== floorIndex) break;
          const a = this.tenants.get(e.tenant);
          if (a) for (let i = 0; i < 3; i++) {
            const s = this.sprite('fx.star', a.x, a.y - TENANT_H);
            this.tweens.add({ targets: s, x: a.x + (i - 1) * 20, y: a.y - TENANT_H - 18, alpha: 0, angle: 180, duration: 700, onComplete: () => s.setVisible(false) });
          }
          break;
        }
        case 'trap':
          if (e.floor !== floorIndex) break;
          if (e.how === 'fire') this.flash(e.cell, 0xffffff);
          else this.float(centerX(e.cell), cellY(e.cell) + 40, e.how === 'disarm' ? 'Disarmed!' : 'Spotted!', 'bad', 13);
          break;
        case 'gold':
          if (e.floor !== floorIndex || e.n <= 0) break;
          this.coins(centerX(e.cell), floorY(e.cell) - 20, e.n);
          this.float(centerX(e.cell), floorY(e.cell) - 40, `+${num(e.n, style)}g`, 'gold', 17);
          break;
        case 'steal':
          if (e.floor !== floorIndex) break;
          this.float(centerX(e.cell), floorY(e.cell) - 40, `−${num(e.n, style)}g pocketed`, 'bad', 13);
          break;
        case 'fame':
          if (e.floor !== floorIndex || e.n <= 0) break;
          this.float(centerX(e.cell), floorY(e.cell) - 60, `+${num(e.n, style)} fame`, 'fame', 14);
          break;
        case 'say': {
          if (partyFloor(e.party) !== floorIndex) break;
          const a = this.heroAt(e.hero);
          if (a) this.bubble(a.x, a.y - HERO_H - 10, e.text);
          break;
        }
        case 'buy': {
          if (partyFloor(e.party) !== floorIndex) break;
          const a = this.heroAt(e.hero);
          if (a && floats++ < 24) this.float(a.x, a.y - HERO_H - 4, `bought ${itemDef(e.item).name}`, 'gold', 11);
          break;
        }
        case 'build':
          if (e.floor !== floorIndex) break;
          if (e.what === 'dig' || e.what === 'build' || e.what === 'upgrade') {
            for (let i = 0; i < (this.calm() ? 2 : 6); i++) {
              const s = this.add.circle(centerX(e.cell) + (Math.random() - 0.5) * 90, floorY(e.cell) - Math.random() * 30, 6 + Math.random() * 8, 0xd8c8b0, 0.8).setDepth(16);
              this.tweens.add({ targets: s, y: s.y - 20, alpha: 0, scale: 1.6, duration: 600, onComplete: () => s.destroy() });
            }
          }
          break;
        default:
          break;
      }
    }
  }
}

/** Which hero sprite to use for someone. Exported for the panels. */
export const heroSprite = (h: Hero): string => `hero.${h.cls}`;
export const tenantSprite = (t: Tenant): string => `tenant.${t.species}`;
