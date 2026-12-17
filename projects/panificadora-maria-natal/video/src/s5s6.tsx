import React from 'react';
import {Bow, Candle, Food, Sparkle, Sprig} from './art';
import {Snow, Vignette} from './common';
import {C, FONT, H, TL, W, clamp, easeBack, easeInOut, easeOut, lerp, prog, rnd} from './lib';

const mod = (a: number, n: number) => ((a % n) + n) % n;
const P0 = TL.marks.parade[0];
const MORPH = TL.marks.wreath[0];
const RING_R = 330;
const RING_C: [number, number] = [960, 540];
const RING_SCALE = 0.8;

type Item = (typeof TL.items)[number];
type Lane = {y: number; scale: number; v: number; period: number};
const lanes = TL.lanes as Record<string, Lane>;

export const laneX = (it: {x0: number; lane?: string}, laneKey: string, f: number) => {
	const L = lanes[laneKey];
	const t = (f - P0) / 60;
	return mod(it.x0 + L.v * t, L.period) - 240;
};

const slotOf = (idx: number) => TL.ringOrder.indexOf(idx);

// ---------- fundo: bokeh quente ----------
const PartyBg: React.FC<{f: number; glow?: number}> = ({f, glow = 0}) => (
	<g>
		<defs>
			<linearGradient id="partyG" x1="0" y1="0" x2="0" y2="1">
				<stop offset="0" stopColor="#3a1216" />
				<stop offset="1" stopColor="#130608" />
			</linearGradient>
			<radialGradient id="bokG">
				<stop offset="0" stopColor="#fff" stopOpacity={0.9} />
				<stop offset="0.7" stopColor="#fff" stopOpacity={0.55} />
				<stop offset="1" stopColor="#fff" stopOpacity={0} />
			</radialGradient>
		</defs>
		<rect width={W} height={H} fill="url(#partyG)" />
		{Array.from({length: 30}).map((_, i) => {
			const cols = ['#ffb347', '#ff6a4d', '#f4c552', '#4aa073', '#ff8f6b'];
			const r = 28 + rnd(i * 3) * 70;
			const x = (rnd(i * 5) * (W + 200) + (f - 600) * (0.2 + rnd(i) * 0.3)) % (W + 200) - 100;
			const y = 60 + rnd(i * 7) * 960;
			return <circle key={i} cx={x} cy={y} r={r} fill={cols[i % 5]} opacity={(0.1 + rnd(i * 9) * 0.16) * (0.7 + 0.3 * Math.sin(f * 0.04 + i))} />;
		})}
		<ellipse cx={960} cy={560} rx={900} ry={600} fill="url(#warm)" opacity={0.1 + 0.4 * glow} style={{mixBlendMode: 'screen'}} />
	</g>
);

const Rail: React.FC<{y: number; k: number}> = ({y, k}) => (
	<g>
		<rect x={0} y={y} width={W} height={16 * k} fill="#5b3a22" />
		<rect x={0} y={y} width={W} height={4 * k} fill="#c8935a" opacity={0.8} />
		<rect x={0} y={y + 16 * k} width={W} height={26 * k} fill="#000" opacity={0.28} filter="url(#blur6)" />
	</g>
);

// ===================== S5 — desfile (600–780) e S6 — coroa (780–…) =====================
export const S5: React.FC<{f: number}> = ({f}) => {
	const items = TL.items as Item[];
	const ft = f - MORPH;
	const morph = f >= MORPH;
	const wreathGlow = prog(f, MORPH, MORPH + 120);
	const lockT = easeInOut(prog(f, 960, 1030));
	const gS = lerp(1, 0.74, lockT);
	const gY = lerp(0, -140, lockT);
	const fgItems = TL.foreground;
	const nSprig = 38;

	const itemEls = items.map((it, i) => {
		const L = lanes[it.lane];
		const slot = slotOf(i);
		const ang = (-90 + slot * 30) * (Math.PI / 180);
		const tx = RING_C[0] + RING_R * Math.cos(ang);
		const ty = RING_C[1] + RING_R * Math.sin(ang);
		const delay = slot * 3;
		const u = morph ? easeInOut(prog(f, MORPH + delay, MORPH + delay + 56)) : 0;
		// posição na pista (continua depois de 780 sem teleporte)
		const fx = morph ? 0 : 0;
		const xNow = morph ? laneXAt(it, it.lane, MORPH) + L.v * ((f - MORPH) / 60) : laneX(it, it.lane, f);
		const bump = 1 + 0.14 * Math.exp(-Math.pow((xNow - 960) / 150, 2)) * (1 - u);
		const wob = (it.lane === 'B' ? 1 : -1) * Math.sin((f / 60) * 3 + i) * 3.5 * (1 - u);
		const x = lerp(xNow, tx, u);
		const y = lerp(L.y + Math.sin((f / 60) * 2.4 + i * 1.3) * 5, ty, u);
		const s = lerp(L.scale, RING_SCALE, u) * bump;
		const rot = lerp(wob, ang * (180 / Math.PI) + 90, u);
		if (x < -260 && u < 0.05) return null;
		if (x > W + 260 && u < 0.05) return null;
		return (
			<g key={i} transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
				<Food kind={it.kind} baked={1} />
			</g>
		);
	});

	// itens da pista que ficam "atrás" da coroa: desenhados todos juntos (ordem por pista)
	const lanesFirst = itemEls;

	return (
		<g>
			<PartyBg f={f} glow={wreathGlow} />
			{!morph && (
				<>
					<Rail y={L_A_RAIL} k={1} />
					<Rail y={L_B_RAIL} k={1.3} />
				</>
			)}
			{morph && (
				<g opacity={1 - easeOut(prog(f, MORPH, MORPH + 30))}>
					<Rail y={L_A_RAIL} k={1} />
					<Rail y={L_B_RAIL} k={1.3} />
				</g>
			)}
			<g transform={`translate(0 ${gY * 0}) translate(960 540) translate(0 ${gY}) scale(${gS}) translate(-960 -540)`}>
				{/* pinheiro */}
				{Array.from({length: nSprig}).map((_, k) => {
					const a = (-90 + (k / nSprig) * 360) * (Math.PI / 180);
					const p = easeOut(prog(f, MORPH + 8 + (k / nSprig) * 60, MORPH + 48 + (k / nSprig) * 60));
					if (p <= 0) return null;
					const r = RING_R + (k % 2 ? 14 : -14);
					return (
						<g key={k} transform={`translate(${RING_C[0] + r * Math.cos(a)} ${RING_C[1] + r * Math.sin(a)}) rotate(${(a * 180) / Math.PI + 90 + (k % 2 ? 14 : -14)}) scale(${p * 1.25})`}>
							<Sprig seed={k * 5 + 2} />
						</g>
					);
				})}
				{/* frutinhas vermelhas */}
				{Array.from({length: 22}).map((_, k) => {
					const a = (-90 + 7 + (k / 22) * 360) * (Math.PI / 180);
					const p = easeBack(prog(f, MORPH + 50 + k * 2, MORPH + 72 + k * 2));
					if (p <= 0) return null;
					const r = RING_R + (rnd(k) - 0.5) * 70;
					return <circle key={k} cx={RING_C[0] + r * Math.cos(a)} cy={RING_C[1] + r * Math.sin(a)} r={7 * p} fill={C.red} stroke="#6b0f1a" strokeWidth={1.5} />;
				})}
				{/* luzes */}
				{Array.from({length: 30}).map((_, k) => {
					const a = (-90 + 6 + (k / 30) * 360) * (Math.PI / 180);
					const on = prog(f, 936, 950);
					if (on <= 0) return null;
					const tw = f > 1180 ? 0.8 : 0.55 + 0.45 * Math.sin(f * 0.12 + k * 1.7);
					const col = [C.gold, '#fff0b8', '#ff8a6b', '#9fe3b7'][k % 4];
					const r = RING_R + 52 * (k % 2 ? 1 : -1) * 0.8;
					const x = RING_C[0] + r * Math.cos(a);
					const y = RING_C[1] + r * Math.sin(a);
					return (
						<g key={k} opacity={on}>
							<circle cx={x} cy={y} r={16 * tw} fill={col} opacity={0.35} />
							<circle cx={x} cy={y} r={5} fill={col} />
						</g>
					);
				})}
				{lanesFirst}
				{/* vela */}
				{f > 918 && (
					<g transform={`translate(960 ${lerp(640, 560, easeOut(prog(f, 918, 940)))}) scale(1.35)`} opacity={easeOut(prog(f, 918, 932))}>
						<Candle flame={f > 1180 ? 1180 / 8 : f / 8} lit={easeOut(prog(f, 936, 952))} />
					</g>
				)}
				{/* laço */}
				{f > TL.marks.bow - 14 && (
					<g transform={`translate(${960 + RING_R * Math.cos((105 * Math.PI) / 180)} ${540 + RING_R * Math.sin((105 * Math.PI) / 180) - lerp(-420, 0, easeBack(prog(f, TL.marks.bow - 14, TL.marks.bow + 12)))}) rotate(-6) scale(.62)`}>
						<Bow />
					</g>
				)}
			</g>
			{/* figurantes em primeiro plano (desfocados) */}
			{!morph &&
				fgItems.map((it, i) => {
					const L = lanes.F;
					const x = mod(it.x0 + L.v * ((f - P0) / 60), L.period) - 520;
					if (x < -300 || x > W + 300) return null;
					return (
						<g key={i} filter="url(#blur14)" opacity={0.85} transform={`translate(${x} ${L.y + Math.sin(i * 2) * 120}) rotate(${(i % 2 ? 1 : -1) * 12}) scale(${L.scale})`}>
							<Food kind={it.kind} baked={1} />
						</g>
					);
				})}
			<Snow f={f} start={MORPH} density={0.55} fadeIn={40} fadeOutAt={1130} />
			{/* faíscas do sino final */}
			{f >= TL.marks.bell && f < TL.marks.bell + 70 &&
				[
					[960 + 250, 300, 1.0],
					[960 - 290, 520, 0.8],
					[960 + 60, 120, 1.2],
					[960 - 140, 700, 0.7],
					[960 + 330, 560, 0.7],
				].map(([x, y, sc], i) => {
					const k = prog(f, TL.marks.bell + i * 5, TL.marks.bell + i * 5 + 40);
					const o = Math.sin(k * Math.PI);
					return <Sparkle key={i} x={x} y={y - 140 * lockT * 0.4} s={46 * (sc as number) * (0.4 + 0.6 * o)} o={o} rot={k * 40} />;
				})}
			{f >= 1000 && (
				<g>
					<text
						x={960}
						y={860 + (1 - easeOut(prog(f, 1000, 1040))) * 26}
						textAnchor="middle"
						fontFamily={FONT}
						fontWeight={800}
						fontSize={128}
						letterSpacing={-1}
						fill={C.cream}
						opacity={easeOut(prog(f, 1000, 1034))}
						style={{filter: 'drop-shadow(0 6px 22px rgba(0,0,0,.55))'}}
					>
						Panificadora Maria
					</text>
					<text
						x={960}
						y={952 + (1 - easeOut(prog(f, 1040, 1072))) * 18}
						textAnchor="middle"
						fontFamily={FONT}
						fontWeight={700}
						fontSize={54}
						letterSpacing={lerp(22, 13, easeOut(prog(f, 1040, 1100)))}
						fill={C.gold}
						opacity={easeOut(prog(f, 1040, 1070))}
					>
						FELIZ NATAL
					</text>
				</g>
			)}
			<Vignette o={0.55} />
		</g>
	);
};

const L_A_RAIL = lanes.A.y + 112;
const L_B_RAIL = lanes.B.y + 132;
const laneXAt = (it: {x0: number}, key: string, f: number) => laneX(it, key, f);
