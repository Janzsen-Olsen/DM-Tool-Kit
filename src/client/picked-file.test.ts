import { describe, expect, it } from 'vitest';
import { titleFromFileName, whyNotAPicture, whyNotForAPin } from './picked-file';

describe('whyNotAPicture', () => {
  it('explains how to export a Wonderdraft project file', () => {
    expect(whyNotAPicture('My World.wonderdraft_map')).toContain('press Ctrl+E');
    expect(whyNotAPicture('MY WORLD.WONDERDRAFT_MAP')).toContain('press Ctrl+E');
  });

  it('lets pictures through', () => {
    expect(whyNotAPicture('My World.png')).toBeUndefined();
  });
});

describe('whyNotForAPin', () => {
  it('refuses only a very large picture', () => {
    expect(whyNotForAPin({ size: 5_000_000 })).toBeUndefined();
    expect(whyNotForAPin({ size: 60_000_000 })).toContain('too large');
  });
});

describe('titleFromFileName', () => {
  it('drops the file ending and tidies underscores', () => {
    expect(titleFromFileName('Shattered_Coast.v2.png')).toBe('Shattered Coast.v2');
  });

  it('always gives a title', () => {
    expect(titleFromFileName('_.png')).toBe('Untitled map');
  });
});
