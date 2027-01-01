import { describe, expect, it } from 'vitest';
import { csv, months } from '@/lib/owner/accountant';

describe('accountant file', () => {
  it('keeps typed text from running as a formula and quotes commas', () => {
    expect(csv([['=1+1', 'a,b', -5]])).toBe('\uFEFF\'=1+1,"a,b",-5.00\r\n');
  });
  it('lists twelve months by Nepal time', () => {
    const list = months(new Date('2026-12-31T20:00:00Z'));
    expect(list[0]).toBe('2027-01');
    expect(list).toHaveLength(12);
    expect(list[11]).toBe('2026-02');
  });
});
