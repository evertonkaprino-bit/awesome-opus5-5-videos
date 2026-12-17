import React from 'react';
import tl from './timeline.json';

export const TL = tl;
export const FPS = tl.fps;
export const W = tl.width;
export const H = tl.height;

export const C = {
	night0: '#070d24',
	night1: '#14264a',
	night2: '#27426e',
	cream: '#fff4de',
	flour: '#fffaf0',
	dough: '#ecc98f',
	doughDark: '#cf9d5c',
	crust: '#c98a3c',
	crustDark: '#8f5420',
	gold: '#f4c552',
	glow: '#ffb347',
	ember: '#ff7a1f',
	red: '#b3202f',
	redHi: '#d9364a',
	pine: '#2c5a43',
	pineHi: '#4a8a62',
	pineDark: '#173626',
	wood: '#4b2f1b',
	woodDark: '#24150b',
	steel: '#aab4bd',
	steelDark: '#5d6872',
};

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const prog = (f: number, a: number, b: number) => clamp((f - a) / (b - a));
export const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
export const easeOut5 = (t: number) => 1 - Math.pow(1 - t, 5);
export const easeIn = (t: number) => t * t * t;
export const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const easeBack = (t: number) => {
	const c1 = 1.9;
	const c3 = c1 + 1;
	return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};

// pseudo-aleatório determinístico
export const rnd = (n: number) => {
	const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
	return x - Math.floor(x);
};

export const FONT = "'Nunito', 'Nunito Sans', 'Helvetica Neue', Arial, sans-serif";

// ---------- formas dos cortadores (raio ≈ 100) ----------
type P = [number, number];

const smoothClosed = (pts: P[]): string => {
	const n = pts.length;
	const g = (i: number) => pts[((i % n) + n) % n];
	let d = `M${g(0)[0].toFixed(1)},${g(0)[1].toFixed(1)}`;
	for (let i = 0; i < n; i++) {
		const p0 = g(i - 1);
		const p1 = g(i);
		const p2 = g(i + 1);
		const p3 = g(i + 2);
		const c1x = p1[0] + (p2[0] - p0[0]) / 6;
		const c1y = p1[1] + (p2[1] - p0[1]) / 6;
		const c2x = p2[0] - (p3[0] - p1[0]) / 6;
		const c2y = p2[1] - (p3[1] - p1[1]) / 6;
		d += `C${c1x.toFixed(1)},${c1y.toFixed(1)} ${c2x.toFixed(1)},${c2y.toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
	}
	return d + 'Z';
};

const poly = (pts: P[]) => 'M' + pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join('L') + 'Z';

const starPts = (): P[] => {
	const out: P[] = [];
	for (let i = 0; i < 10; i++) {
		const r = i % 2 === 0 ? 100 : 46;
		const a = (-90 + i * 36) * (Math.PI / 180);
		out.push([r * Math.cos(a), r * Math.sin(a) + 6]);
	}
	return out;
};

const mirror = (right: P[]): P[] => {
	const left = right.slice(1, -1).reverse().map((p) => [-p[0], p[1]] as P);
	return [...right, ...left];
};

const heartPts = (): P[] => {
	const out: P[] = [];
	for (let i = 0; i < 40; i++) {
		const t = (i / 40) * Math.PI * 2;
		const x = 16 * Math.pow(Math.sin(t), 3);
		const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
		out.push([x * 6.1, y * 6.1 + 6]);
	}
	return out;
};

export type ShapeName = 'star' | 'tree' | 'bell' | 'man' | 'heart';

export const SHAPES: Record<ShapeName, string> = {
	star: poly(starPts()),
	tree: poly([
		[0, -100], [-42, -45], [-22, -45], [-62, 0], [-32, 0], [-78, 52], [-14, 52], [-14, 92],
		[14, 92], [14, 52], [78, 52], [32, 0], [62, 0], [22, -45], [42, -45],
	]),
	bell: smoothClosed([
		[0, -96], [14, -90], [20, -70], [32, -40], [44, -2], [60, 36], [80, 62], [80, 80],
		[0, 84], [-80, 80], [-80, 62], [-60, 36], [-44, -2], [-32, -40], [-20, -70], [-14, -90],
	]),
	man: smoothClosed(
		mirror([
			[0, -100], [22, -94], [32, -72], [26, -50], [18, -38], [58, -44], [86, -34], [92, -14],
			[76, -2], [44, -6], [38, 8], [46, 44], [58, 82], [46, 100], [22, 94], [8, 58], [0, 52],
		]),
	),
	heart: smoothClosed(heartPts()),
};
