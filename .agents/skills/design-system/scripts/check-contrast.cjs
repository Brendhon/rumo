#!/usr/bin/env node
/*
 * Checks the Rumo color tokens:
 *  1. WCAG contrast of every text/background pair the design system promises (MASTER.md, section 2).
 *  2. That status colors stay distinguishable under deuteranopia, protanopia and tritanopia.
 *
 * Usage (from the repository root):
 *   node .agents/skills/design-system/scripts/check-contrast.cjs [path/to/tokens.css]
 * Exits with code 1 when any check fails.
 */
'use strict';
const fs = require('fs');
const path = require('path');

const tokensPath = process.argv[2] || path.join('front', 'src', 'styles', 'tokens.css');
const css = fs.readFileSync(tokensPath, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
const raw = {};
for (const m of css.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) raw[m[1]] = m[2].trim();

function resolve(name, seen = new Set()) {
  if (!(name in raw)) throw new Error(`Token not found: ${name}`);
  if (seen.has(name)) throw new Error(`Circular token: ${name}`);
  seen.add(name);
  const v = raw[name];
  const ref = v.match(/^var\((--[\w-]+)\)$/);
  return ref ? resolve(ref[1], seen) : v;
}

function parse(value) {
  const hex = value.match(/^#([0-9a-f]{6})$/i);
  if (hex) return { rgb: [0, 2, 4].map((i) => parseInt(hex[1].slice(i, i + 2), 16) / 255), a: 1 };
  const rgba = value.match(/^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*(?:,\s*([\d.]+)\s*)?\)$/i);
  if (rgba) return { rgb: rgba.slice(1, 4).map((n) => Number(n) / 255), a: rgba[4] === undefined ? 1 : Number(rgba[4]) };
  throw new Error(`Unsupported color value: ${value}`);
}

const color = (name) => parse(resolve(name));
const over = (fg, bg) => ({ rgb: fg.rgb.map((c, i) => fg.a * c + (1 - fg.a) * bg.rgb[i]), a: 1 });
const lin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const luminance = ({ rgb }) => {
  const [r, g, b] = rgb.map(lin);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const BACKGROUNDS = ['--color-bg-canvas', '--color-bg-surface', '--color-bg-elevated'];
const TEXT_ON_BACKGROUNDS = ['--color-text-primary', '--color-text-secondary', '--color-accent-text'];
// Status colors are checked on every background and on their own soft tint over the surface.
const STATUS = ['success', 'warning', 'danger', 'info', 'highlight', 'neutral'];
const FILLED = [
  ['--color-accent-foreground', '--color-accent-solid'],
  ['--color-accent-foreground', '--color-accent-hover'],
  ['--color-danger-foreground', '--color-danger-solid'],
];
const UI_BOUNDARY = [['--color-accent-text', BACKGROUNDS]]; // focus ring, >= 3:1

const failures = [];
const rows = [];
function check(fgName, bg, bgLabel, min) {
  const ratio = contrast(over(color(fgName), bg), bg);
  rows.push(`${ratio >= min ? 'ok  ' : 'FAIL'} ${ratio.toFixed(2).padStart(5)} >= ${min}  ${fgName} on ${bgLabel}`);
  if (ratio < min) failures.push(`${fgName} on ${bgLabel}: ${ratio.toFixed(2)} < ${min}`);
}

const surface = color('--color-bg-surface');
for (const bgName of BACKGROUNDS) {
  for (const fg of [...TEXT_ON_BACKGROUNDS, ...STATUS.map((s) => `--color-${s}`)]) check(fg, color(bgName), bgName, 4.5);
}
for (const s of STATUS) {
  const tint = over(color(`--color-${s}-soft`), surface);
  check(`--color-${s}`, tint, `--color-${s}-soft over surface`, 4.5);
}
for (const [fg, bg] of FILLED) check(fg, color(bg), bg, 4.5);
for (const [fg, bgs] of UI_BOUNDARY) for (const bg of bgs) check(fg, color(bg), `${bg} (UI boundary)`, 3);

// Color-vision deficiency simulation (Machado, Oliveira & Fernandes 2009, severity 1.0), in linear RGB.
const CVD = {
  normal: null,
  deuteranopia: [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.01182, 0.04294, 0.968881]],
  protanopia: [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]],
  tritanopia: [[1.255528, -0.076749, -0.178779], [-0.078411, 0.930809, 0.147602], [0.004733, 0.691367, 0.3039]],
};
function lab(linear) {
  const [r, g, b] = linear;
  const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  const x = f((0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047);
  const y = f(0.2126 * r + 0.7152 * g + 0.0722 * b);
  const z = f((0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}
function simulate(c, m) {
  const l = c.rgb.map(lin);
  return m ? m.map((row) => Math.min(1, Math.max(0, row[0] * l[0] + row[1] * l[1] + row[2] * l[2]))) : l;
}
// CIE76 distance; below ~10 two small badges are hard to tell apart.
const MIN_DISTANCE = 15;
for (const [vision, m] of Object.entries(CVD)) {
  let worst = { d: Infinity };
  for (let i = 0; i < STATUS.length; i++) {
    for (let j = i + 1; j < STATUS.length; j++) {
      const a = lab(simulate(color(`--color-${STATUS[i]}`), m));
      const b = lab(simulate(color(`--color-${STATUS[j]}`), m));
      const d = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
      if (d < worst.d) worst = { d, pair: `${STATUS[i]} × ${STATUS[j]}` };
    }
  }
  const ok = worst.d >= MIN_DISTANCE;
  rows.push(`${ok ? 'ok  ' : 'FAIL'} ${worst.d.toFixed(1).padStart(5)} >= ${MIN_DISTANCE}  closest status pair, ${vision}: ${worst.pair}`);
  if (!ok) failures.push(`status colors too close under ${vision}: ${worst.pair} (${worst.d.toFixed(1)})`);
}

console.log(rows.join('\n'));
if (failures.length) {
  console.error(`\n${failures.length} check(s) failed:\n- ${failures.join('\n- ')}`);
  process.exit(1);
}
console.log(`\nAll ${rows.length} checks passed.`);
