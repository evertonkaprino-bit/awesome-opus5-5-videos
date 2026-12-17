import React from 'react';
import {C, FONT, H, W, SHAPES, ShapeName, clamp, easeInOut, easeOut, lerp, prog, rnd} from './lib';

// ---------- texto: um lugar para ler, palavra a palavra, foco → nítido ----------
export const Line: React.FC<{f: number; text: string; a: number; b: number; y: number; size?: number}> = ({f, text, a, b, y, size = 92}) => {
	if (f < a - 2 || f > b + 12) return null;
	const words = text.split(' ');
	const out = 1 - prog(f, b, b + 10);
	return (
		<div
			style={{
				position: 'absolute',
				left: 0,
				width: W,
				top: y - size * 0.75,
				height: size * 1.5,
				display: 'flex',
				justifyContent: 'center',
				alignItems: 'center',
				gap: size * 0.26,
				fontFamily: FONT,
				fontWeight: 700,
				fontSize: size,
				color: C.cream,
				letterSpacing: '-0.01em',
				textShadow: '0 4px 28px rgba(5,8,25,.55), 0 1px 3px rgba(5,8,25,.5)',
				opacity: out,
			}}
		>
			{words.map((w, i) => {
				const t = easeOut(prog(f, a + i * 7, a + i * 7 + 11));
				return (
					<span key={i} style={{display: 'inline-block', opacity: t, transform: `translateY(${(1 - t) * 18}px)`, filter: `blur(${(1 - t) * 9}px)`}}>
						{w}
					</span>
				);
			})}
		</div>
	);
};

// ---------- neve / farinha ----------
const cumCache: number[] = [];
const speedMult = (f: number) => (f < 56 ? 1 : f < 84 ? lerp(1, 0.38, (f - 56) / 28) : 0.38);
export const cum = (f: number) => {
	if (cumCache.length === 0) {
		let s = 0;
		for (let i = 0; i < 1400; i++) {
			cumCache.push(s);
			s += speedMult(i);
		}
	}
	return cumCache[Math.min(1399, Math.max(0, Math.floor(f)))];
};

const mod = (a: number, n: number) => ((a % n) + n) % n;

// jato de farinha da peneira (cone) — continua como flocos depois do corte
export const FlourStream: React.FC<{f: number}> = ({f}) => {
	const N = 520;
	const fade = 1 - prog(f, 96, 122);
	if (fade <= 0) return null;
	const sizeK = f < 56 ? 1 : lerp(1, 0.45, easeInOut(prog(f, 56, 84)));
	const streakK = f < 56 ? 1 : lerp(1, 0.1, easeInOut(prog(f, 56, 80)));
	const c = cum(f) / 60;
	return (
		<g opacity={fade}>
			{/* nuvem macia de pó */}
			<g filter="url(#blur14)" opacity={f < 84 ? 0.38 : 0.38 * (1 - prog(f, 84, 100))}>
				{[0, 1, 2, 3, 4].map((i) => (
					<ellipse key={i} cx={960 + Math.sin(f * 0.07 + i * 2) * 40} cy={330 + i * 120} rx={120 + i * 26} ry={90} fill={C.flour} />
				))}
			</g>
			{Array.from({length: N}).map((_, i) => {
				const v = 1250 + rnd(i * 1.3) * 800;
				const y0 = rnd(i * 2.1) * 700;
				const fall = mod(y0 + v * c, 700);
				const y = 232 + fall;
				const spread = 140 + fall * 0.2;
				const x = 960 + (rnd(i * 3.7) - 0.5) * 2 * spread + Math.sin(i + f * 0.05) * 3;
				const r = (1.2 + Math.pow(rnd(i * 5.3), 2) * 5.4) * sizeK;
				const ry = r + 10 * streakK * (v / 2000) * (0.4 + rnd(i));
				return <ellipse key={i} cx={x} cy={y} rx={r} ry={ry} fill={C.flour} opacity={0.3 + rnd(i * 9.1) * 0.55} />;
			})}
		</g>
	);
};

export const Snow: React.FC<{f: number; start: number; density?: number; fadeIn?: number; fadeOutAt?: number}> = ({f, start, density = 1, fadeIn = 20, fadeOutAt = 1e9}) => {
	const k = easeOut(prog(f, start, start + fadeIn)) * (1 - prog(f, fadeOutAt, fadeOutAt + 50));
	if (k <= 0) return null;
	const t = (f - start) / 60 + 3.7;
	const layer = (n: number, vMin: number, vMax: number, rMin: number, rMax: number, op: number, salt: number) =>
		Array.from({length: Math.round(n * density)}).map((_, i) => {
			const v = vMin + rnd(i * 1.7 + salt) * (vMax - vMin);
			const x0 = rnd(i * 2.9 + salt) * (W + 120) - 60;
			const y = mod(rnd(i * 4.1 + salt) * (H + 60) + v * t, H + 60) - 30;
			const x = x0 + Math.sin(t * (0.6 + rnd(i + salt)) + i) * 22 + t * -8;
			const r = rMin + rnd(i * 6.3 + salt) * (rMax - rMin);
			return <circle key={`${salt}-${i}`} cx={mod(x + 60, W + 120) - 60} cy={y} r={r} fill={C.flour} opacity={op * (0.55 + rnd(i * 8.8) * 0.45)} />;
		});
	return (
		<g opacity={k}>
			{layer(150, 36, 66, 1.1, 2.3, 0.6, 11)}
			{layer(110, 80, 140, 2.4, 4.6, 0.92, 29)}
		</g>
	);
};

// ---------- transição: cortador de biscoito que cresce e revela a próxima cena ----------
export const CutterWipe: React.FC<{
	f: number;
	range: [number, number];
	shape: ShapeName;
	cx: number;
	cy: number;
	sMax: number;
	spin?: number;
	id: string;
	children: React.ReactNode;
}> = ({f, range, shape, cx, cy, sMax, spin = 70, id, children}) => {
	if (f >= range[1]) return null;
	const t = prog(f, range[0], range[1]);
	const s = f < range[0] ? 0.0001 : lerp(0.35, sMax, Math.pow(easeInOut(t), 1.5));
	const rot = t * spin;
	const tr = `translate(${cx} ${cy}) rotate(${rot}) scale(${s})`;
	const d = SHAPES[shape];
	return (
		<g>
			<mask id={id} maskUnits="userSpaceOnUse" x={0} y={0} width={W} height={H}>
				<rect width={W} height={H} fill="#fff" />
				<path d={d} fill="#000" stroke="#000" strokeWidth={14} strokeLinejoin="round" transform={tr} />
			</mask>
			<g mask={`url(#${id})`}>{children}</g>
			{f >= range[0] && (
				<>
					<path d={d} fill="none" stroke="#6b7680" strokeWidth={22} strokeLinejoin="round" vectorEffect="non-scaling-stroke" transform={tr} opacity={0.5} />
					<path d={d} fill="none" stroke="url(#steel)" strokeWidth={13} strokeLinejoin="round" vectorEffect="non-scaling-stroke" transform={tr} />
					<path d={d} fill="none" stroke={C.gold} strokeWidth={3} strokeLinejoin="round" vectorEffect="non-scaling-stroke" transform={`translate(${cx} ${cy}) rotate(${rot}) scale(${s * 0.985})`} opacity={0.9 * (1 - t * 0.5)} />
				</>
			)}
		</g>
	);
};

export const Vignette: React.FC<{o?: number}> = ({o = 0.55}) => (
	<g pointerEvents="none">
		<defs>
			<radialGradient id="vig" cx="0.5" cy="0.5" r="0.75">
				<stop offset="0.55" stopColor="#000" stopOpacity={0} />
				<stop offset="1" stopColor="#000" stopOpacity={o} />
			</radialGradient>
		</defs>
		<rect width={W} height={H} fill="url(#vig)" />
	</g>
);
