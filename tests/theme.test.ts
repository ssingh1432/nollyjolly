import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { pickTheme } from '@/lib/theme';

const css = readFileSync('src/app/globals.css', 'utf8');
const block = (selector: string) => Object.fromEntries(
  [...css.split(`\n${selector} {`)[1]!.split('}')[0]!.matchAll(/--nj-([\w-]+): (#[0-9a-f]{6})/g)].map((m) => [m[1]!, m[2]!]));
const light = (hex: string) => [1, 3, 5].reduce((sum, at, i) => {
  const c = parseInt(hex.slice(at, at + 2), 16) / 255;
  return sum + [0.2126, 0.7152, 0.0722][i]! * (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
}, 0);
const ratio = (a: string, b: string) => {
  const [hi, lo] = [light(a), light(b)].sort((x, y) => y - x);
  return (hi! + 0.05) / (lo! + 0.05);
};

test.each(['warm', 'premium', 'bold'])('%s theme text meets WCAG AA', (name) => {
  const t = { ...block(':root'), ...(name === 'warm' ? {} : block(`[data-theme="${name}"]`)) };
  const white = '#ffffff';
  const text: [string, string][] = [
    [t.text!, t.bg!], [t.text!, t.surface!], [t.text!, t.tint!], [t.muted!, t.bg!], [t.muted!, t.surface!],
    [t['brand-ink']!, t.bg!], [t['brand-ink']!, t.surface!], [t['brand-ink']!, t.tint!],
    [white, t['brand-ink']!], [white, t['brand-hover']!], [t['secondary-ink']!, t.bg!],
    [t.text!, t.cta!], [t.text!, t['cta-hover']!],
  ];
  for (const [fg, bg] of text) expect(ratio(fg, bg), `${fg} on ${bg}`).toBeGreaterThanOrEqual(4.5);
  for (const edge of [t.edge!, t.focus!]) expect(ratio(edge, t.bg!)).toBeGreaterThanOrEqual(3);
});

test('owner colours meet WCAG AA', () => {
  const t = block(':root:has([data-owner])');
  for (const [fg, bg] of [[t.text!, t.bg!], [t.muted!, t.bg!], [t.muted!, t.surface!], [t.text!, t.tint!], ['#ffffff', t['brand-ink']!], ['#d6a84f', t['brand-ink']!]]) {
    expect(ratio(fg!, bg!), `${fg} on ${bg}`).toBeGreaterThanOrEqual(4.5);
  }
  expect(ratio(t.edge!, t.bg!)).toBeGreaterThanOrEqual(3);
});

test('an unknown theme falls back to the default', () => {
  expect([pickTheme(undefined), pickTheme('dark'), pickTheme('toString'), pickTheme('bold')]).toEqual(['warm', 'warm', 'warm', 'bold']);
});
