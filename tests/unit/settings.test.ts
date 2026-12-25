import { expect, it } from 'vitest';
import { readSettings } from '../../src/app/settings';

const usual = readSettings(null);

it('come back as they were left', () => {
  const mine = { mute: true, sound: false, volume: 0.25, music: true, musicVolume: 0, place: false, placeVolume: 1, motion: 'reduced' };
  expect(readSettings(JSON.stringify(mine))).toEqual(mine);
  // One that was never touched is as it comes.
  expect(readSettings('{"sound":false}')).toEqual({ ...usual, sound: false });
});

it('are as they come if somebody has been at them', () => {
  for (const text of ['', 'loud', 'null', '7', '[]', '{"volume":"loud","musicVolume":null,"sound":1,"music":"yes","mute":"please","place":[],"motion":7}', '{"volume":1e9,"musicVolume":-1,"placeVolume":2}']) {
    expect(readSettings(text), text).toEqual(usual);
  }
});
