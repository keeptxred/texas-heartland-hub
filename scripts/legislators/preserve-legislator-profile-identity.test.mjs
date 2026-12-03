import { describe, expect, it } from 'vitest';
import { preserveLegislatorProfileIdentity } from './preserve-legislator-profile-identity.mjs';

describe('House roster identity continuity', () => {
  const seat = { chamber: 'house', district: 75, website: 'https://house.texas.gov/members/2410', name: 'Mary E. González', slug: 'mary-e-gonzalez', authority: { slug: 'mary-e-gonzalez' }, vacant: false };
  it('preserves reviewed profile and authority keys for the same official member', () => {
    expect(preserveLegislatorProfileIdentity(seat)).toMatchObject({ name: 'Mary González', slug: 'mary-gonzalez', authority: { slug: 'mary-gonzalez' } });
  });
  it.each([{district: 76}, {website: 'https://house.texas.gov/members/9999'}, {name: 'Mary Other'}, {vacant: true}])('does not transfer an established identity onto a different or vacant seat', change => {
    const other = {...seat, ...change};
    expect(preserveLegislatorProfileIdentity(other)).toBe(other);
  });
});
