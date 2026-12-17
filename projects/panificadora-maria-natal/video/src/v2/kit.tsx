import React from 'react';
import tl2 from './tl2.json';
import {Sparkle, Sprig} from '../art';
import {C, FONT, clamp, easeBack, easeOut, lerp, prog, rnd} from '../lib';

export const T2 = tl2;
export const VW = 1080;
export const VH = 1920;
export const NARR = tl2.narrationStart;
const mod = (a: number, n: number) => ((a % n) + n) % n;

// ---------- neve em formato vertical ----------
export const SnowV: React.FC<{f: number; t0?: number; density?: number; opacity?: number}> = ({f, t0 = 0, density = 1, opacity = 1}) => {
	const t = (f - t0) / 60 + 3.1;
	const layer = (n: number, vMin: number, vMax: number, rMin: number, rMax: number, op: number, salt: number) =>
		Array.from({length: Math.round(n * density)}).map((_, i) => {
			const v = vMin + rnd(i * 1.7 + salt) * (vMax - vMin);
			const x0 = rnd(i * 2.9 + salt) * (VW + 120) - 60;
			const y = mod(rnd(i * 4.1 + salt) * (VH + 60) + v * t, VH + 60) - 30;
			const x = x0 + Math.sin(t * (0.6 + rnd(i + salt)) + i) * 22 - t * 8;
			const r = rMin + rnd(i * 6.3 + salt) * (rMax - rMin);
			return <circle key={`${salt}-${i}`} cx={mod(x + 60, VW + 120) - 60} cy={y} r={r} fill={C.flour} opacity={op * (0.55 + rnd(i * 8.8) * 0.45)} />;
		});
	return (
		<svg width={VW} height={VH} viewBox={`0 0 ${VW} ${VH}`} style={{position: 'absolute', left: 0, top: 0, opacity, pointerEvents: 'none'}}>
			{layer(90, 40, 70, 1.1, 2.3, 0.6, 11)}
			{layer(70, 90, 150, 2.4, 4.8, 0.92, 29)}
		</svg>
	);
};

// ---------- guirlanda de pinheiro com bolas e luzinhas ----------
const swagPoint = (u: number, y0: number, sag: number, x0: number, x1: number) => ({
	x: lerp(x0, x1, u),
	y: y0 + sag * Math.sin(Math.PI * u),
});

export const Garland: React.FC<{f: number; start: number; y?: number; bulbs?: boolean}> = ({f, start, y = 70, bulbs = true}) => {
	const k = easeBack(prog(f, start, start + 26));
	const drop = (1 - k) * -360;
	const sway = Math.sin(f * 0.05) * 3;
	const swags = [
		{x0: -40, x1: 560, sag: 120, y0: y},
		{x0: 520, x1: 1120, sag: 140, y0: y + 6},
	];
	const cols = ['#d9364a', '#f4c552', '#ffffff', '#4a8a62', '#ff7a1f'];
	return (
		<svg width={VW} height={VH} viewBox={`0 0 ${VW} ${VH}`} style={{position: 'absolute', left: 0, top: 0, pointerEvents: 'none'}}>
			<g transform={`translate(${sway} ${drop})`}>
				{swags.map((s, si) => (
					<g key={si}>
						<path d={Array.from({length: 21}).map((_, i) => { const p = swagPoint(i / 20, s.y0, s.sag, s.x0, s.x1); return `${i ? 'L' : 'M'}${p.x.toFixed(1)},${p.y.toFixed(1)}`; }).join('')} stroke="#0f2418" strokeWidth={14} fill="none" strokeLinecap="round" />
						{Array.from({length: 17}).map((_, i) => {
							const u = (i + 0.5) / 17;
							const p = swagPoint(u, s.y0, s.sag, s.x0, s.x1);
							const q = swagPoint(Math.min(1, u + 0.02), s.y0, s.sag, s.x0, s.x1);
							const ang = (Math.atan2(q.y - p.y, q.x - p.x) * 180) / Math.PI;
							return (
								<g key={i} transform={`translate(${p.x} ${p.y}) rotate(${ang + (i % 2 ? 8 : -8)}) scale(${0.9 + rnd(i + si * 7) * 0.3})`}>
									<Sprig seed={i * 3 + si} len={150} />
								</g>
							);
						})}
						{bulbs &&
							Array.from({length: 9}).map((_, i) => {
								const u = (i + 0.5) / 9;
								const p = swagPoint(u, s.y0, s.sag, s.x0, s.x1);
								const tw = 0.55 + 0.45 * Math.sin(f * 0.12 + i * 1.7 + si * 2);
								return (
									<g key={`b${i}`} transform={`translate(${p.x} ${p.y + 12})`}>
										<circle r={34} fill={cols[(i + si) % 5]} opacity={0.22 * tw} />
										<circle r={9} fill={cols[(i + si) % 5]} />
										<circle cx={-3} cy={-3} r={3} fill="#fff" opacity={0.8} />
									</g>
								);
							})}
						{[0.2, 0.5, 0.78].map((u, i) => {
							const p = swagPoint(u, s.y0, s.sag, s.x0, s.x1);
							const c = i % 2 ? C.gold : C.red;
							const L = 50 + i * 10;
							return (
								<g key={`o${i}`} transform={`translate(${p.x} ${p.y})`}>
									<path d={`M0,0 V${L}`} stroke="#d8c58a" strokeWidth={2.5} />
									<g transform={`translate(0 ${L + 30}) rotate(${Math.sin(f * 0.06 + i + si) * 6})`}>
										<rect x={-7} y={-34} width={14} height={9} rx={2} fill="#c9b36d" />
										<circle r={29} fill={c} />
										<circle r={29} fill="url(#shine)" />
										<path d="M-27,2 Q0,-8 27,2" stroke="#fff" strokeWidth={4} fill="none" opacity={0.55} />
										<circle cx={-9} cy={-10} r={6} fill="#fff" opacity={0.65} />
									</g>
								</g>
							);
						})}
					</g>
				))}
			</g>
		</svg>
	);
};

// ---------- cantoneira de pinheiro (canto inferior da cena) ----------
export const Corner: React.FC<{x: number; y: number; flip?: boolean; f: number; start: number}> = ({x, y, flip, f, start}) => {
	const k = easeOut(prog(f, start, start + 24));
	return (
		<g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1) translate(${(1 - k) * -160} ${(1 - k) * 90})`}>
			{[0, 1, 2, 3].map((i) => (
				<g key={i} transform={`rotate(${-18 - i * 17}) translate(${40 + i * 6} 0)`}>
					<Sprig seed={i * 5 + 3} len={190} />
				</g>
			))}
			<g transform="translate(46 -30)">
				<circle r={22} fill={C.red} />
				<circle r={22} fill="url(#shine)" />
				<circle cx={-6} cy={-7} r={5} fill="#fff" opacity={0.6} />
			</g>
			<g transform="translate(110 -62)">
				<circle r={13} fill={C.gold} />
				<circle cx={-4} cy={-4} r={3.5} fill="#fff" opacity={0.7} />
			</g>
		</g>
	);
};

// ---------- legenda karaokê: um só lugar para ler ----------
export const CAP_Y = 1590;
const words = tl2.words as [string, number, number][];

export const Captions: React.FC<{f: number}> = ({f}) => {
	const t = f / 60 - NARR; // tempo na narração
	return (
		<>
			{tl2.phrases.map(([a, b], pi) => {
				const isLast = pi === tl2.phrases.length - 1;
				const start = words[a][1] - 0.16;
				const nextStart = isLast ? 1e9 : words[tl2.phrases[pi + 1][0]][1] - 0.16;
				const end = isLast ? 99 : Math.min(words[b][2] + 0.34, nextStart - 0.12);
				if (t < start - 0.05 || t > end + 0.12) return null;
				const tin = easeOut(clamp((t - start) / 0.2));
				const tout = isLast ? 1 : 1 - clamp((t - end) / 0.1);
				const size = isLast ? 138 : 88;
				return (
					<div
						key={pi}
						style={{
							position: 'absolute',
							left: 60,
							width: VW - 120,
							top: CAP_Y - 130,
							height: 260,
							display: 'flex',
							flexWrap: 'wrap',
							justifyContent: 'center',
							alignContent: 'center',
							columnGap: size * 0.24,
							rowGap: size * 0.02,
							fontFamily: FONT,
							fontWeight: 800,
							fontSize: size,
							lineHeight: 1.12,
							letterSpacing: '-0.01em',
							opacity: tin * tout,
							transform: `translateY(${(1 - tin) * 22}px)`,
							filter: `blur(${(1 - tin) * 8}px)`,
							textShadow: '0 4px 26px rgba(5,8,25,.7), 0 2px 4px rgba(5,8,25,.65)',
						}}
					>
						{words.slice(a, b + 1).map((w, i) => {
							const on = easeOut(clamp((t - w[1] + 0.04) / 0.16));
							const mix = on;
							return (
								<span
									key={i}
									style={{
										display: 'inline-block',
										color: `rgb(${Math.round(lerp(255, 255, mix))},${Math.round(lerp(244, 214, mix))},${Math.round(lerp(222, 120, mix))})`,
										opacity: lerp(0.38, 1, mix),
										transform: `scale(${1 + 0.07 * Math.sin(Math.PI * clamp((t - w[1]) / 0.34)) * (t >= w[1] ? 1 : 0)})`,
									}}
								>
									{w[0]}
								</span>
							);
						})}
					</div>
				);
			})}
		</>
	);
};

export const SparkleField: React.FC<{f: number; t0: number; n?: number; cx: number; cy: number; rx: number; ry: number}> = ({f, t0, n = 10, cx, cy, rx, ry}) => (
	<svg width={VW} height={VH} viewBox={`0 0 ${VW} ${VH}`} style={{position: 'absolute', left: 0, top: 0, pointerEvents: 'none'}}>
		{Array.from({length: n}).map((_, i) => {
			const ph = prog(f, t0 + i * 6, t0 + i * 6 + 36);
			const o = Math.sin(Math.PI * ph);
			const a = rnd(i * 3.1) * Math.PI * 2;
			return <Sparkle key={i} x={cx + Math.cos(a) * rx * (0.5 + rnd(i) * 0.5)} y={cy + Math.sin(a) * ry * (0.5 + rnd(i * 2) * 0.5)} s={14 + rnd(i * 5) * 26} o={o} rot={ph * 90} />;
		})}
	</svg>
);
