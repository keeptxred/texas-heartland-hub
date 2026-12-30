import { describe, expect, it } from 'vitest';
import { AMENDMENT_2025_LOOKUP, AMENDMENT_TO_FOLLOWUP } from './constitutional-amendment-history';

describe('historical 2025 constitutional amendment source reconciliation', () => {
  it('retains all 17 exact ballot identities and only 16 listed in the November 19 proclamation', () => {
    expect(AMENDMENT_2025_LOOKUP.map(row => row[0])).toEqual(Array.from({ length: 17 }, (_, i) => i + 1));
    expect(AMENDMENT_2025_LOOKUP.map(row => row[1])).toEqual(['SJR 59','SJR 18','SJR 5','HJR 7','HJR 99','HJR 4','HJR 133','HJR 2','HJR 1','SJR 84','SJR 85','SJR 27','SJR 2','SJR 3','SJR 34','SJR 37','HJR 34']);
    expect(AMENDMENT_2025_LOOKUP.filter(row => row[4] === 'certified')).toHaveLength(16);
    expect(AMENDMENT_2025_LOOKUP.filter(row => row[4] === 'omitted').map(row => row[0])).toEqual([14]);
  });
  it('provides a practical next source question and precise analysis page for every measure', () => {
    expect(AMENDMENT_2025_LOOKUP.map(row => row[5])).toEqual([1,9,13,21,29,33,39,45,49,53,57,63,73,79,87,91,95]);
    for (const row of AMENDMENT_2025_LOOKUP) {
      expect(AMENDMENT_TO_FOLLOWUP[row[3]].length).toBeGreaterThan(40);
    }
    expect(AMENDMENT_2025_LOOKUP.filter(row => row[3] === 'Property-tax authority').map(row => row[0])).toEqual([5,7,9,10,11,17]);
    expect(AMENDMENT_2025_LOOKUP.find(row => row[0] === 13)?.[3]).toBe('Property-tax provision');
  });
});
