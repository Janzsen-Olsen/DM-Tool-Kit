import { describe, expect, it } from 'vitest';
import { parseCampaign } from './campaign';

describe('parseCampaign', () => {
  it('accepts a minimal campaign', () => {
    const result = parseCampaign({ formatVersion: 1, name: 'The Shattered Coast' });
    expect(result).toEqual({
      ok: true,
      campaign: { formatVersion: 1, name: 'The Shattered Coast' },
    });
  });

  it('keeps an optional tagline and trims stray spaces', () => {
    const result = parseCampaign({ formatVersion: 1, name: '  Embervale ', tagline: ' Act I ' });
    expect(result).toEqual({
      ok: true,
      campaign: { formatVersion: 1, name: 'Embervale', tagline: 'Act I' },
    });
  });

  it('rejects a campaign with no name, saying which field is wrong', () => {
    const result = parseCampaign({ formatVersion: 1, name: '   ' });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.problems).toEqual(['name: The campaign needs a name.']);
    }
  });

  it('rejects a file written in an unknown format version', () => {
    const result = parseCampaign({ formatVersion: 99, name: 'Future file' });
    expect(result.ok).toBe(false);
  });

  it('rejects something that is not an object at all', () => {
    expect(parseCampaign('hello').ok).toBe(false);
    expect(parseCampaign(null).ok).toBe(false);
  });
});
