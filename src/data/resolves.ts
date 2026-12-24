import type { ResolveDef, ResolveId } from './types';

/**
 * New Year resolutions. The steward writes down three on the first night of spring, and you keep one, or say that you will.
 * {n} is how many: `base`, plus `each` for every settler, to the nearest `step`.
 */
export const RESOLVES: Record<ResolveId, ResolveDef> = {
  bread: {
    id: 'bread', title: 'Bake {n} loaves', text: 'It’s only bread, but it’s a lot of it.', count: 'made.bread', when: [{ built: 'bakery' }],
    base: 100, each: 18, step: 50, marks: 70, standing: 3,
  },
  ale: {
    id: 'ale', title: 'Brew {n} of ale', text: 'Nobody will be against it.', count: 'made.ale', when: [{ built: 'brewhouse' }],
    base: 60, each: 6, step: 10, marks: 75, standing: 2,
  },
  cloth: {
    id: 'cloth', title: 'Weave {n} cloths', text: 'Everybody will need a coat, and Merrowport will need several.', count: 'made.cloth', when: [{ built: 'weaver' }],
    base: 50, each: 2, step: 10, marks: 85, standing: 3,
  },
  tools: {
    id: 'tools', title: 'Forge {n} tools', text: 'We could start with the hinges.', count: 'made.tools', when: [{ built: 'smithy' }],
    base: 40, each: 1.4, step: 10, marks: 95, standing: 3,
  },
  stone: {
    id: 'stone', title: 'Cut {n} of stone', text: 'It isn’t going anywhere until somebody does.', count: 'made.stone', when: [{ built: 'quarry' }],
    base: 60, each: 3, step: 10, marks: 70, standing: 3,
  },
  kept: {
    id: 'kept', title: 'Keep {n} contracts', text: 'And your temper with whoever wrote them.', count: 'kept', when: [{ count: 'offers', n: 2 }],
    base: 3, each: 0.03, step: 1, marks: 90, standing: 5,
  },
  caravans: {
    id: 'caravans', title: 'Send {n} caravans', text: 'The mule has been putting on weight.', count: 'caravans', when: [{ built: 'yard' }],
    base: 3, each: 0.1, step: 1, marks: 85, standing: 2,
  },
  improved: {
    id: 'improved', title: 'Improve {n} buildings', text: 'We could begin with whichever one leaks.', count: 'improved', when: [{ rank: 1 }],
    base: 2, each: 0.05, step: 1, marks: 80, standing: 3,
  },
  deeds: {
    id: 'deeds', title: 'Buy {n} more hexes', text: 'We’ve run out of places to put the sheep’s opinions.', count: 'deeds',
    base: 3, each: 0.05, step: 1, marks: 75, standing: 3,
  },
  joined: {
    id: 'joined', title: 'Take in {n} settlers', text: 'They’ll need beds, and somebody to talk to.', count: 'joined',
    base: 5, each: 0.12, step: 1, marks: 70, standing: 4,
  },
  content: {
    id: 'content', title: 'Get everybody {n}% content', text: 'On average. There’s always one.', look: 'mood',
    base: 78, each: 0, step: 1, marks: 90, standing: 3,
  },
  thrift: {
    id: 'thrift', title: 'Put by {n} marks', text: 'In the strongroom, all at once, where I can look at it.', look: 'coin',
    base: 300, each: 35, step: 100, marks: 60, standing: 4,
  },
  alive: {
    id: 'alive', title: 'Get to next New Year without burying anybody', text: 'It’s a low bar, but it’s a good one.', look: 'deaths',
    base: 1, each: 0, step: 1, marks: 80, standing: 5,
  },
};
export const RESOLVE_LIST = Object.values(RESOLVES);
