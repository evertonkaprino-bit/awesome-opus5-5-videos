import React from 'react';
import {OffthreadVideo, Sequence, staticFile} from 'remotion';
import {Cookie, Food, Bow, Sparkle, Sprig} from '../art';
import {C, clamp, easeBack, easeInOut, easeOut, lerp, prog, rnd} from '../lib';
import {Logo3D} from './logo3d';
import {Corner, Garland, SnowV, SparkleField, T2, VH, VW} from './kit';

const mod = (a: number, n: number) => ((a % n) + n) % n;
const fill: React.CSSProperties = {position: 'absolute', left: 0, top: 0, width: VW, height: VH, overflow: 'hidden'};

// ---------- 1. gancho: o logotipo gira em 3D sobre a noite nevada ----------
export const Hook: React.FC<{f: number}> = ({f}) => {
	const k = easeBack(prog(f, 0, 38));
	const spin = lerp(-95, 0, easeOut(prog(f, 0, 40))) + Math.sin(f * 0.045) * 9 * prog(f, 40, 70);
	const shine = prog(f, 34, 70);
	return (
		<div style={{...fill, background: 'radial-gradient(ellipse at 50% 42%, #27426e 0%, #14264a 45%, #070d24 100%)'}}>
			<svg width={VW} height={VH} viewBox={`0 0 ${VW} ${VH}`} style={{position: 'absolute', left: 0, top: 0}}>
				<ellipse cx={540} cy={820} rx={520} ry={420} fill="url(#warm)" opacity={0.28 * k} />
				{Array.from({length: 26}).map((_, i) => (
					<circle key={i} cx={rnd(i * 3) * VW} cy={rnd(i * 5) * 900} r={1.4 + rnd(i) * 2} fill={C.flour} opacity={0.35 + 0.5 * Math.abs(Math.sin(f * 0.06 + i))} />
				))}
			</svg>
			<div style={{position: 'absolute', left: 60, top: 820 - 480 * (713 / 1400) * 0.5 * 1.0, transform: `scale(${0.5 + 0.5 * k})`, transformOrigin: '50% 50%'}}>
				<Logo3D kind="main" width={960} rotY={spin} rotX={-6 + Math.sin(f * 0.04) * 3} depth={64} layers={34} shine={shine} opacity={clamp(f / 8)} />
			</div>
			<SparkleField f={f} t0={30} cx={540} cy={820} rx={470} ry={260} n={9} />
			<SnowV f={f} density={0.9} />
		</div>
	);
};

// ---------- cena com a filmagem real + elementos de Natal ----------
export const Footage: React.FC<{f: number; from: number; src: string; tint?: string}> = ({f, from, src, tint = 'rgba(255,170,60,0.08)'}) => {
	const lf = f - from;
	const zoom = 1 + 0.045 * prog(lf, 0, 130);
	return (
		<div style={{...fill, background: 'linear-gradient(#0a1330, #14264a)'}}>
			<div style={{position: 'absolute', left: 0, top: 60, width: VW, height: 1440, overflow: 'hidden', borderRadius: 0}}>
				<Sequence from={from} layout="none">
					<div style={{width: VW, height: 1440, transform: `scale(${zoom})`, transformOrigin: '50% 40%'}}>
						<OffthreadVideo src={staticFile(src)} muted style={{width: VW, height: 1440, objectFit: 'cover'}} />
					</div>
				</Sequence>
				<div style={{position: 'absolute', inset: 0, background: tint}} />
				<div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(7,13,36,.55) 0%, rgba(7,13,36,0) 22%, rgba(7,13,36,0) 70%, rgba(7,13,36,.75) 100%)'}} />
			</div>
			<Garland f={f} start={from + 6} y={72} />
			<svg width={VW} height={VH} viewBox={`0 0 ${VW} ${VH}`} style={{position: 'absolute', left: 0, top: 0}}>
				<Corner x={0} y={1500} f={f} start={from + 14} />
				<Corner x={VW} y={1500} flip f={f} start={from + 18} />
			</svg>
			<SnowV f={f} t0={from} density={0.8} />
		</div>
	);
};

// ---------- 2. forno: porta abre, bandeja de biscoitos sai ----------
const Steam: React.FC<{x: number; y: number; f: number; n?: number; k?: number}> = ({x, y, f, n = 5, k = 1}) => (
	<g filter="url(#blur14)">
		{Array.from({length: n}).map((_, i) => {
			const ph = mod(f * 0.011 + i / n, 1);
			return <ellipse key={i} cx={x + Math.sin(ph * 7 + i * 2) * 26 + (i - n / 2) * 34} cy={y - ph * 330} rx={26 + ph * 40} ry={36 + ph * 40} fill="#fff" opacity={Math.sin(Math.PI * ph) * 0.3 * k} />;
		})}
	</g>
);

export const Oven: React.FC<{f: number; from: number}> = ({f, from}) => {
	const m = T2.marks;
	const door = easeInOut(prog(f, m.ovenDoor[0], m.ovenDoor[1]));
	const tray = easeOut(prog(f, m.trayOut[0], m.trayOut[1]));
	const baked = prog(f, m.ovenDoor[0] + 10, m.trayOut[1]);
	const glow = 0.5 + 0.5 * Math.sin(f * 0.15);
	const cx = 540;
	const gy = 1130; // base da janela
	const doorH = 470 * (1 - door * 0.88);
	return (
		<div style={{...fill, background: 'linear-gradient(#2a140c, #1a0b06 70%, #3b2012)'}}>
			<svg width={VW} height={VH} viewBox={`0 0 ${VW} ${VH}`} style={{position: 'absolute', left: 0, top: 0}}>
				{/* azulejos da parede */}
				<g opacity={0.14} stroke="#ffcf8a" strokeWidth={2}>
					{Array.from({length: 11}).map((_, i) => <path key={`v${i}`} d={`M${i * 108},0 V1450`} />)}
					{Array.from({length: 14}).map((_, i) => <path key={`h${i}`} d={`M0,${i * 108} H${VW}`} />)}
				</g>
				<ellipse cx={cx} cy={920} rx={640} ry={540} fill="url(#warm)" opacity={0.2 + 0.18 * door} />
				{/* corpo do forno */}
				<rect x={110} y={560} width={860} height={860} rx={44} fill="#3a2a22" />
				<rect x={110} y={560} width={860} height={860} rx={44} fill="url(#shine)" opacity={0.28} />
				<rect x={140} y={590} width={800} height={150} rx={26} fill="#241813" />
				{[0, 1, 2, 3].map((i) => (
					<g key={i} transform={`translate(${250 + i * 190} 665)`}>
						<circle r={38} fill="url(#steelV)" />
						<path d="M0,-30 V-8" stroke="#2a2e33" strokeWidth={6} strokeLinecap="round" transform={`rotate(${-50 + i * 38})`} />
					</g>
				))}
				{/* interior */}
				<rect x={200} y={prog(0, 0, 1) + 660 + 110} width={680} height={470} rx={22} fill="#1a0a05" />
				<rect x={200} y={770} width={680} height={470} rx={22} fill="url(#warm)" opacity={0.35 + 0.65 * door + 0.1 * glow} />
				{[870, 1010, 1130].map((y) => <path key={y} d={`M214,${y} H866`} stroke="#8b929a" strokeWidth={6} opacity={0.5 * door} />)}
				{/* vidro/porta que tomba para a frente */}
				<g>
					<rect x={176} y={gy - doorH + 80} width={728} height={doorH - 66 + (doorH < 100 ? 0 : 0)} rx={24} fill="#2c2f36" opacity={1} />
					<rect x={206} y={gy - doorH + 110} width={668} height={Math.max(0, doorH - 126)} rx={14} fill="#10161f" opacity={0.92 - 0.3 * door} />
					<rect x={206} y={gy - doorH + 110} width={668} height={Math.max(0, doorH - 126)} rx={14} fill="url(#warm)" opacity={0.25 * glow * (1 - door)} />
					<rect x={176} y={gy + 12 - 22} width={728} height={20} rx={10} fill="url(#steel)" />
				</g>
				{/* bandeja saindo */}
				<g transform={`translate(${cx} ${lerp(1040, 1410, tray)}) scale(${lerp(0.82, 1.18, tray)})`} opacity={prog(f, m.ovenDoor[0] + 6, m.ovenDoor[0] + 18)}>
					<rect x={-300} y={26} width={600} height={34} rx={14} fill="#707a84" />
					<rect x={-300} y={26} width={600} height={34} rx={14} fill="url(#steelV)" opacity={0.8} />
					<rect x={-330} y={20} width={660} height={20} rx={10} fill="#a3adb6" />
					{(['star', 'tree', 'bell'] as const).map((s, i) => (
						<g key={s} transform={`translate(${(i - 1) * 205} -50) rotate(${(i - 1) * 6})`}>
							<Cookie shape={s} baked={baked} r={86} />
						</g>
					))}
				</g>
				<Steam x={cx} y={1040} f={f} k={prog(f, m.ovenDoor[0] + 12, m.ovenDoor[1] + 18)} />
				{Array.from({length: 9}).map((_, i) => {
					const ph = mod(f * 0.012 + i * 0.113, 1);
					return <circle key={i} cx={260 + rnd(i * 4) * 560} cy={1100 - ph * 560} r={2 + rnd(i) * 3} fill={C.glow} opacity={Math.sin(Math.PI * ph) * 0.8 * door} />;
				})}
			</svg>
			<Garland f={f} start={from + 4} y={60} bulbs />
			<SnowV f={f} t0={from} density={0.35} opacity={0.5} />
		</div>
	);
};

// ---------- 3. cafezinho natalino ----------
export const Coffee: React.FC<{f: number}> = ({f}) => {
	const m = T2.marks;
	const k = easeBack(prog(f, m.mugIn[0], m.mugIn[1]));
	const cx = 540;
	const cy = 900;
	return (
		<div style={{...fill, background: 'linear-gradient(#f7e6c8, #e8c995 55%, #b97c44)'}}>
			<svg width={VW} height={VH} viewBox={`0 0 ${VW} ${VH}`} style={{position: 'absolute', left: 0, top: 0}}>
				{Array.from({length: 22}).map((_, i) => {
					const cols = ['#ffd27a', '#ff8f6b', '#fff3d4', '#c5463a', '#6aa67f'];
					return <circle key={i} cx={rnd(i * 5) * VW} cy={80 + rnd(i * 7) * 900} r={26 + rnd(i * 3) * 64} fill={cols[i % 5]} opacity={(0.14 + rnd(i * 9) * 0.2) * (0.7 + 0.3 * Math.sin(f * 0.04 + i))} />;
				})}
				{/* bancada */}
				<rect x={0} y={1180} width={VW} height={800} fill="#6b3f22" />
				<rect x={0} y={1180} width={VW} height={14} fill="#c8935a" />
				<rect x={0} y={1194} width={VW} height={160} fill="#000" opacity={0.18} filter="url(#blur14)" />
				<g transform={`translate(${cx} ${cy}) scale(${0.3 + 0.7 * k})`} opacity={clamp(k * 3)}>
					<ellipse cx={0} cy={300} rx={330} ry={46} fill="#000" opacity={0.3} filter="url(#blur6)" />
					{/* pires */}
					<ellipse cx={0} cy={280} rx={320} ry={58} fill="#f5ecdc" />
					<ellipse cx={0} cy={268} rx={250} ry={38} fill="#e6d8bf" />
					{/* caneca */}
					<path d="M-210,-170 H210 V70 C210,200 130,270 0,270 C-130,270 -210,200 -210,70 Z" fill="#b3202f" />
					<path d="M-210,-170 H210 V70 C210,200 130,270 0,270 C-130,270 -210,200 -210,70 Z" fill="url(#shine)" opacity={0.6} />
					<path d="M210,-110 C330,-120 330,70 190,80" fill="none" stroke="#b3202f" strokeWidth={46} strokeLinecap="round" />
					<path d="M210,-110 C330,-120 330,70 190,80" fill="none" stroke="#d9364a" strokeWidth={10} strokeLinecap="round" opacity={0.6} />
					<ellipse cx={0} cy={-170} rx={210} ry={44} fill="#8a1420" />
					<ellipse cx={0} cy={-172} rx={190} ry={34} fill="#3a1d10" />
					<ellipse cx={-40} cy={-178} rx={90} ry={12} fill="#6d3d1f" opacity={0.8} />
					{/* faixa branca com abetos e flocos */}
					<rect x={-210} y={-60} width={420} height={96} fill="#fff6e4" />
					{[-150, -50, 50, 150].map((x, i) => (
						<g key={x} transform={`translate(${x} ${-12})`}>
							{i % 2 === 0 ? (
								<path d="M0,-34 L-22,0 H-10 L-28,28 H28 L10,0 H22 Z" fill={C.pine} />
							) : (
								<g stroke={C.red} strokeWidth={5} strokeLinecap="round">
									{[0, 60, 120].map((a) => <path key={a} d="M0,-24 V24" transform={`rotate(${a})`} />)}
								</g>
							)}
						</g>
					))}
				</g>
				{/* vapor */}
				<g transform="translate(0 0)" opacity={prog(f, m.mugIn[0] + 14, m.mugIn[1] + 14)}>
					<Steam2 x={cx} y={cy - 190} f={f} />
				</g>
				{/* biscoito de estrela e canela no pires */}
				<g transform={`translate(${cx + 232} ${cy + 238}) rotate(14) scale(${easeOut(prog(f, m.mugIn[0] + 22, m.mugIn[1] + 32))})`}>
					<Cookie shape="star" baked={1} r={84} />
				</g>
				<g transform={`translate(${cx - 250} ${cy + 262}) rotate(-8) scale(${easeOut(prog(f, m.mugIn[0] + 26, m.mugIn[1] + 36))})`}>
					<Food kind="ring" />
				</g>
			</svg>
			<Garland f={f} start={m.mugIn[0] + 2} y={64} bulbs />
			<SnowV f={f} t0={m.mugIn[0]} density={0.3} opacity={0.5} />
		</div>
	);
};

const Steam2: React.FC<{x: number; y: number; f: number}> = ({x, y, f}) => (
	<g filter="url(#blur14)">
		{Array.from({length: 6}).map((_, i) => {
			const ph = mod(f * 0.009 + i / 6, 1);
			return <ellipse key={i} cx={x + Math.sin(ph * 6 + i * 1.7) * 44 + (i - 3) * 20} cy={y - ph * 480} rx={30 + ph * 56} ry={44 + ph * 48} fill="#fff" opacity={Math.sin(Math.PI * ph) * 0.5} />;
		})}
	</g>
);

// ---------- 4. desfile de doces e biscoitos ----------
type Lane = {y: number; scale: number; v: number; period: number};
const lanes = T2.lanes as Record<string, Lane>;
const P0 = T2.marks.paradeStart;

export const Parade: React.FC<{f: number}> = ({f}) => {
	const t = (f - P0) / 60;
	const fg = (T2.foreground as {kind: string; x0: number}[]).map((it, i) => ({...it, x: mod(it.x0 + lanes.F.v * t, lanes.F.period) - 300, key: i}));
	return (
		<div style={{...fill, background: 'linear-gradient(#3a1216, #130608)'}}>
			<svg width={VW} height={VH} viewBox={`0 0 ${VW} ${VH}`} style={{position: 'absolute', left: 0, top: 0}}>
				{Array.from({length: 26}).map((_, i) => {
					const cols = ['#ffb347', '#ff6a4d', '#f4c552', '#4aa073', '#ff8f6b'];
					const x = mod(rnd(i * 5) * (VW + 200) + (f - 600) * (0.2 + rnd(i) * 0.3), VW + 200) - 100;
					return <circle key={i} cx={x} cy={80 + rnd(i * 7) * 1500} r={30 + rnd(i * 3) * 80} fill={cols[i % 5]} opacity={(0.1 + rnd(i * 9) * 0.16) * (0.7 + 0.3 * Math.sin(f * 0.04 + i))} />;
				})}
				<ellipse cx={540} cy={940} rx={760} ry={640} fill="url(#warm)" opacity={0.3} style={{mixBlendMode: 'screen'}} />
				{(['A', 'B'] as const).map((L) => {
					const lane = lanes[L];
					const items = T2.items.filter((it) => it.lane === L);
					const ry = lane.y + 100 * lane.scale;
					const enter = easeOut(prog(f, P0 - 14 + (L === 'B' ? 6 : 0), P0 + 18));
					return (
						<g key={L} opacity={enter}>
							<rect x={0} y={ry} width={VW} height={16 * lane.scale} fill="#5b3a22" />
							<rect x={0} y={ry} width={VW} height={4 * lane.scale} fill="#c8935a" opacity={0.8} />
							<rect x={0} y={ry + 16 * lane.scale} width={VW} height={26 * lane.scale} fill="#000" opacity={0.3} filter="url(#blur6)" />
							{items.map((it, i) => {
								const x = mod(it.x0 + lane.v * t, lane.period) - 240;
								const bob = Math.sin(f * 0.08 + i * 1.3) * 5;
								return (
									<g key={i} transform={`translate(${x} ${lane.y + bob}) scale(${lane.scale})`}>
										<Food kind={it.kind} />
									</g>
								);
							})}
						</g>
					);
				})}
				<g filter="url(#blur14)" opacity={0.9}>
					{fg.map((it) => (
						<g key={it.key} transform={`translate(${it.x} ${lanes.F.y}) scale(${lanes.F.scale})`}>
							<Food kind={it.kind} />
						</g>
					))}
				</g>
			</svg>
			<SnowV f={f} t0={P0} density={0.25} opacity={0.4} />
		</div>
	);
};

// ---------- 5. coroa: itens voam, formam o círculo e o selo gira em 3D ----------
const RING_R = 410;
const RC: [number, number] = [540, 880];

export const Wreath: React.FC<{f: number}> = ({f}) => {
	const m = T2.marks;
	const end = T2.duration;
	const items = T2.items.slice(0, 12);
	const spin = lerp(78, 0, easeOut(prog(f, m.badgeIn[0], m.badgeIn[1]))) + Math.sin(f * 0.04) * 7 * prog(f, m.badgeIn[1], m.badgeIn[1] + 20) * (1 - prog(f, end - 100, end - 70));
	const kb = easeBack(prog(f, m.badgeIn[0], m.badgeIn[1]));
	const bow = easeBack(prog(f, m.bow, m.bow + 22));
	const final = prog(f, m.bell, m.bell + 30);
	return (
		<div style={{...fill, background: 'linear-gradient(#3a1216, #130608)'}}>
			<svg width={VW} height={VH} viewBox={`0 0 ${VW} ${VH}`} style={{position: 'absolute', left: 0, top: 0}}>
				{Array.from({length: 24}).map((_, i) => {
					const cols = ['#ffb347', '#ff6a4d', '#f4c552', '#4aa073', '#ff8f6b'];
					return <circle key={i} cx={rnd(i * 5) * VW} cy={80 + rnd(i * 7) * 1500} r={30 + rnd(i * 3) * 80} fill={cols[i % 5]} opacity={(0.1 + rnd(i * 9) * 0.16) * (0.7 + 0.3 * Math.sin(f * 0.04 + i))} />;
				})}
				<ellipse cx={RC[0]} cy={RC[1]} rx={700} ry={640} fill="url(#warm)" opacity={0.25 + 0.3 * final} style={{mixBlendMode: 'screen'}} />
				{/* aro de pinheiro */}
				<g opacity={easeOut(prog(f, m.ringStart + 20, m.ringStart + 60))}>
					{Array.from({length: 22}).map((_, i) => {
						const a = (i / 22) * Math.PI * 2;
						const ang = (a * 180) / Math.PI + 90;
						return (
							<g key={i} transform={`translate(${RC[0] + Math.cos(a) * RING_R} ${RC[1] + Math.sin(a) * RING_R}) rotate(${ang + 12})`}>
								<Sprig seed={i * 2 + 1} len={150} />
							</g>
						);
					})}
				</g>
				{items.map((it, idx) => {
					const slot = T2.ringOrder.indexOf(idx);
					const a = (slot / 12) * Math.PI * 2 - Math.PI / 2 + Math.PI / 12;
					const tx = RC[0] + Math.cos(a) * RING_R;
					const ty = RC[1] + Math.sin(a) * RING_R;
					const t0 = m.ringStart + slot * 3;
					const tt = easeOut(prog(f, t0, t0 + 28));
					const fromX = tx < 540 ? -260 : VW + 260;
					const x = lerp(fromX, tx, tt);
					const y = lerp(RC[1] + 700, ty, tt) - Math.sin(Math.PI * tt) * 120;
					const sc = lerp(1.3, 0.56, tt);
					return (
						<g key={idx} transform={`translate(${x} ${y}) rotate(${(1 - tt) * (slot % 2 ? 160 : -160)}) scale(${sc})`} opacity={clamp(tt * 4)}>
							<Food kind={it.kind} />
						</g>
					);
				})}
				<g transform={`translate(${RC[0]} ${RC[1] - RING_R - 6}) scale(${0.5 * bow})`}>
					<Bow />
				</g>
			</svg>
			<div style={{position: 'absolute', left: RC[0] - 290, top: RC[1] - 290 * (1036 / 1100) * 0.5 * 2 * 0.5, width: 580, transform: `scale(${0.55 + 0.45 * kb})`, transformOrigin: '50% 50%', opacity: clamp(kb * 2)}}>
				<Logo3D kind="badge" width={580} rotY={spin} rotX={-4} depth={56} layers={32} shine={prog(f, m.badgeIn[1] - 10, m.badgeIn[1] + 40)} />
			</div>
			<SparkleField f={f} t0={m.bell - 6} cx={RC[0]} cy={RC[1]} rx={480} ry={520} n={12} />
			<SnowV f={f} t0={m.ringStart} density={0.45} opacity={0.7} />
		</div>
	);
};
