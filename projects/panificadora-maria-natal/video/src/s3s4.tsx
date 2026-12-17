import React from 'react';
import {Cookie, Defs} from './art';
import {Vignette} from './common';
import {C, H, SHAPES, ShapeName, TL, W, clamp, easeBack, easeIn, easeInOut, easeOut, lerp, prog, rnd} from './lib';

type Stamp = (typeof TL.stamps)[number];
const R_CUT = 1.25; // raio do cortador sobre a massa (100 → 125)
const R_SLOT = 0.84;

// ===================== S3 — massa sobre a tábua, cortadores =====================
const Puff: React.FC<{x: number; y: number; t: number; seed: number}> = ({x, y, t, seed}) => {
	if (t < 0 || t > 26) return null;
	const k = t / 26;
	return (
		<g>
			{Array.from({length: 14}).map((_, i) => {
				const a = rnd(seed + i * 1.7) * Math.PI * 2;
				const d = (30 + rnd(seed + i * 3.1) * 90) * easeOut(k);
				return <circle key={i} cx={x + Math.cos(a) * d} cy={y + Math.sin(a) * d * 0.8 - 10 * k} r={(3 + rnd(seed + i) * 6) * (1 - k * 0.4)} fill={C.flour} opacity={0.85 * (1 - k)} />;
			})}
			<circle cx={x} cy={y} r={30 + 120 * easeOut(k)} fill={C.flour} opacity={0.18 * (1 - k)} filter="url(#blur14)" />
		</g>
	);
};

export const S3: React.FC<{f: number}> = ({f}) => {
	const stamps = TL.stamps as Stamp[];
	const pin = prog(f, TL.marks.pin[0], TL.marks.pin[1]);
	const pinX = lerp(20, 1300, easeInOut(pin));
	const trayX = easeIn(prog(f, 372, 404)) * 760;
	const holes = stamps.filter((s) => f >= s.f + 4);
	return (
		<g>
			<defs>
				<linearGradient id="boardG2" x1="0" y1="0" x2="1" y2="1">
					<stop offset="0" stopColor="#6b4426" />
					<stop offset="1" stopColor="#3a2312" />
				</linearGradient>
				<linearGradient id="doughG" x1="0" y1="0" x2="1" y2="1">
					<stop offset="0" stopColor="#f6dcab" />
					<stop offset="1" stopColor="#e2b676" />
				</linearGradient>
				<mask id="slabMask" maskUnits="userSpaceOnUse" x={0} y={0} width={W} height={H}>
					<rect width={W} height={H} fill="#fff" />
					{holes.map((s, i) => (
						<path key={i} d={SHAPES[s.shape as ShapeName]} fill="#000" stroke="#000" strokeWidth={14} strokeLinejoin="round" transform={`translate(${s.cut[0]} ${s.cut[1]}) scale(${R_CUT})`} />
					))}
				</mask>
				<clipPath id="rolled">
					<rect x={0} y={0} width={pinX} height={H} />
				</clipPath>
			</defs>
			<rect width={W} height={H} fill="url(#boardG2)" />
			{Array.from({length: 14}).map((_, i) => (
				<path key={i} d={`M0,${30 + i * 78} C600,${20 + i * 78 + rnd(i) * 26} 1300,${50 + i * 78 - rnd(i + 3) * 26} ${W},${30 + i * 78}`} fill="none" stroke="#1d1108" strokeWidth={2 + rnd(i * 2) * 3} opacity={0.3} />
			))}
			{Array.from({length: 40}).map((_, i) => (
				<circle key={i} cx={rnd(i * 2) * W} cy={rnd(i * 5) * H} r={2 + rnd(i * 3) * 6} fill={C.flour} opacity={0.12 + rnd(i) * 0.2} />
			))}
			{/* massa */}
			<g>
				<rect x={128} y={170} width={1140} height={780} rx={60} fill="#000" opacity={0.32} filter="url(#blur14)" />
				<g mask="url(#slabMask)">
					<rect x={120} y={150} width={1140} height={780} rx={58} fill="#caa066" />
					<rect x={120} y={150} width={1140} height={774} rx={58} fill="url(#doughG)" />
					<g clipPath="url(#rolled)">
						<rect x={120} y={150} width={1140} height={774} rx={58} fill="#fff" opacity={0.16} />
					</g>
					{Array.from({length: 38}).map((_, i) => (
						<circle key={i} cx={170 + rnd(i * 4.4) * 1040} cy={200 + rnd(i * 9.1) * 680} r={3 + rnd(i) * 5} fill={C.flour} opacity={0.3 + rnd(i * 2) * 0.3} />
					))}
				</g>
				{/* bordas internas dos furos */}
				{holes.map((s, i) => (
					<g key={i} transform={`translate(${s.cut[0]} ${s.cut[1]}) scale(${R_CUT})`}>
						<path d={SHAPES[s.shape as ShapeName]} fill="#2a1a0e" opacity={0.45} stroke="#2a1a0e" strokeWidth={14} strokeLinejoin="round" />
						<path d={SHAPES[s.shape as ShapeName]} fill="none" stroke="#f8e3b8" strokeWidth={3} opacity={0.6} strokeLinejoin="round" transform="scale(1.09)" />
					</g>
				))}
			</g>
			{/* rolo */}
			{f >= TL.marks.pin[0] - 4 && f <= TL.marks.pin[1] + 24 && (
				<g transform={`translate(${pinX} 540)`} opacity={1 - prog(f, TL.marks.pin[1] + 6, TL.marks.pin[1] + 24)}>
					<ellipse cx={14} cy={0} rx={50} ry={470} fill="#000" opacity={0.25} filter="url(#blur14)" />
					<rect x={-80} y={-500} width={160} height={36} rx={18} fill="#a77446" />
					<rect x={-80} y={464} width={160} height={36} rx={18} fill="#a77446" />
					<rect x={-48} y={-460} width={96} height={920} rx={14} fill="#d9a468" />
					<rect x={-48} y={-460} width={32} height={920} rx={14} fill="#f1c88f" opacity={0.7} />
					<rect x={22} y={-460} width={26} height={920} rx={10} fill="#8b5a2c" opacity={0.5} />
				</g>
			)}
			{/* bandeja */}
			<g transform={`translate(${trayX} 0)`}>
				<rect x={1316} y={190} width={520} height={740} rx={30} fill="#000" opacity={0.3} filter="url(#blur14)" />
				<rect x={1310} y={170} width={520} height={740} rx={30} fill="url(#steelV)" />
				<rect x={1330} y={190} width={480} height={700} rx={18} fill="#efe2c4" />
				<rect x={1330} y={190} width={480} height={700} rx={18} fill="url(#shine)" opacity={0.25} />
				{stamps.map((s, i) => {
					const u = prog(f, s.f + 12, s.f + 38);
					if (u < 1) return null;
					const k = prog(f, s.f + 38, s.f + 48);
					const sq = 1 + Math.sin(k * Math.PI) * 0.1 * (1 - k);
					return (
						<g key={i} transform={`translate(${s.slot[0]} ${s.slot[1]}) scale(${R_SLOT * sq})`}>
							<ellipse cx={0} cy={118} rx={80} ry={10} fill="#000" opacity={0.18} transform="scale(1 .9)" />
							<Cookie shape={s.shape as ShapeName} baked={0} r={100} />
						</g>
					);
				})}
			</g>
			{/* cortadores + biscoitos em voo */}
			{stamps.map((s, i) => {
				const tau = f - s.f;
				const [cx, cy] = s.cut;
				const els: React.ReactNode[] = [];
				// biscoito levantado (já cortado) e salto até a bandeja
				if (tau >= 4 && tau < 38) {
					const u = prog(f, s.f + 12, s.f + 38);
					const e = easeInOut(u);
					const x = lerp(cx, s.slot[0], e) + trayX * 0;
					const y = lerp(cy, s.slot[1], e) - Math.sin(u * Math.PI) * 170;
					const sc = lerp(R_CUT * (tau < 12 ? 1 + 0.03 * easeOut(prog(tau, 4, 8)) : 1.03), R_SLOT, e);
					const rot = Math.sin(u * Math.PI) * (i % 2 ? 16 : -16);
					els.push(
						<g key="ck" transform={`translate(${x} ${y + (tau < 12 ? 0 : 0)}) rotate(${rot}) scale(${sc})`}>
							<ellipse cx={0} cy={110 + (tau < 12 ? 6 : 28 * Math.sin(u * Math.PI))} rx={92} ry={10} fill="#000" opacity={tau < 12 ? 0.22 : 0.16} />
							<Cookie shape={s.shape as ShapeName} baked={0} r={100} />
						</g>,
					);
				}
				// cortador
				if (tau > -12 && tau < 22) {
					const drop = prog(tau, -12, 0);
					const lift = prog(tau, 6, 20);
					const sc = tau < 0 ? lerp(1.55, 1, easeIn(drop)) : tau < 6 ? 1 - 0.035 * Math.sin(prog(tau, 0, 6) * Math.PI) : lerp(1, 1.4, easeOut(lift));
					const op = tau < -6 ? easeOut(prog(tau, -12, -6)) : 1 - easeIn(prog(tau, 10, 22));
					els.push(
						<g key="cut" opacity={op} transform={`translate(${cx} ${cy + (tau < 0 ? -(1 - drop) * 30 : 0)}) scale(${R_CUT * sc})`}>
							<path d={SHAPES[s.shape as ShapeName]} fill="none" stroke="#000" opacity={0.28} strokeWidth={20} strokeLinejoin="round" transform={`translate(${14 * sc} ${22 * sc})`} />
							<path d={SHAPES[s.shape as ShapeName]} fill="none" stroke="url(#steel)" strokeWidth={11} strokeLinejoin="round" />
							<path d={SHAPES[s.shape as ShapeName]} fill="none" stroke="#fff" strokeWidth={2.5} opacity={0.7} strokeLinejoin="round" transform="scale(.985)" />
						</g>,
					);
				}
				els.push(<Puff key="puff" x={cx} y={cy} t={tau} seed={i * 17 + 3} />);
				return <g key={i}>{els}</g>;
			})}
			<Vignette o={0.55} />
		</g>
	);
};

// ===================== S4 — forno =====================
const OVEN_OPEN = 'M500,860 V560 Q500,380 680,380 H1240 Q1420,380 1420,560 V860 Z';

export const S4: React.FC<{f: number}> = ({f}) => {
	const [d0, d1] = TL.marks.ovenDoor;
	const door = easeInOut(prog(f, d0, d1));
	const doorS = lerp(1, 0.07, door);
	const flick = 0.85 + 0.15 * Math.sin(f * 0.33) * Math.sin(f * 0.17 + 1);
	const trayT = easeOut(prog(f, TL.marks.trayOut[0], TL.marks.trayOut[1]));
	const spill = door;
	const stamps = TL.stamps as Stamp[];
	const trayPos: [number, number][] = [[-190, -70], [0, -70], [190, -70], [-190, 100], [0, 100], [190, 100]];
	return (
		<g>
			<defs>
				<linearGradient id="wallT" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#0f2a2c" />
					<stop offset="1" stopColor="#0a1b1d" />
				</linearGradient>
				<linearGradient id="ovenBody" x1="0" y1="0" x2="1" y2="0">
					<stop offset="0" stopColor="#262e36" />
					<stop offset="0.5" stopColor="#3d4752" />
					<stop offset="1" stopColor="#262e36" />
				</linearGradient>
				<radialGradient id="inside" cx="0.5" cy="0.75" r="0.8">
					<stop offset="0" stopColor="#fff0b0" />
					<stop offset="0.25" stopColor="#ffb347" />
					<stop offset="0.7" stopColor="#d9561a" />
					<stop offset="1" stopColor="#6e220d" />
				</radialGradient>
				<linearGradient id="counter" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#5a3a21" />
					<stop offset="1" stopColor="#2c1a0d" />
				</linearGradient>
				<clipPath id="ovenClip">
					<path d={OVEN_OPEN} />
				</clipPath>
			</defs>
			<rect width={W} height={H} fill="url(#wallT)" />
			{/* azulejos */}
			<g stroke="#07161a" strokeWidth={3} opacity={0.8}>
				{Array.from({length: 17}).map((_, i) => (
					<path key={`v${i}`} d={`M${i * 120},0 V${H}`} />
				))}
				{Array.from({length: 10}).map((_, i) => (
					<path key={`h${i}`} d={`M0,${i * 120} H${W}`} />
				))}
			</g>
			<ellipse cx={960} cy={640} rx={1100} ry={620} fill="url(#warm)" opacity={0.08 + 0.42 * spill} style={{mixBlendMode: 'screen'}} />
			{/* corpo do forno */}
			<path d="M330,900 V440 Q330,226 540,226 H1380 Q1590,226 1590,440 V900 Z" fill="#000" opacity={0.4} transform="translate(0 14)" />
			<path d="M330,900 V440 Q330,226 540,226 H1380 Q1590,226 1590,440 V900 Z" fill="url(#ovenBody)" />
			<path d="M350,890 V440 Q350,246 540,246 H1380 Q1570,246 1570,440 V890" fill="none" stroke="#6a7782" strokeWidth={4} opacity={0.6} />
			<g fill="#58636e">
				{[372, 1548].flatMap((x) => [300, 440, 580, 720, 850].map((y) => <circle key={`${x}${y}`} cx={x} cy={y} r={6} />))}
			</g>
			<rect x={800} y={266} width={320} height={52} rx={10} fill="#171d23" />
			<circle cx={850} cy={292} r={11} fill={spill > 0.2 ? C.glow : '#58636e'} />
			<circle cx={890} cy={292} r={11} fill="#58636e" />
			<text x={1010} y={302} textAnchor="middle" fontFamily="Nunito" fontWeight={800} fontSize={26} fill="#aeb9c3" letterSpacing={2}>
				180°
			</text>
			{/* interior */}
			<g>
				<path d={OVEN_OPEN} fill="url(#inside)" opacity={flick} />
				<g clipPath="url(#ovenClip)">
					{Array.from({length: 10}).map((_, i) => (
						<path key={i} d={`M500,${400 + i * 48} H1420`} stroke="#4a1608" strokeWidth={3} opacity={0.5} />
					))}
					{Array.from({length: 9}).flatMap((_, r) =>
						Array.from({length: 8}).map((__, c) => <path key={`${r}-${c}`} d={`M${500 + c * 120 + (r % 2) * 60},${400 + r * 48} v48`} stroke="#4a1608" strokeWidth={3} opacity={0.45} />),
					)}
					<ellipse cx={960} cy={780} rx={420} ry={120} fill="#fff0b0" opacity={0.25 * flick * spill} filter="url(#blur14)" />
				</g>
				<path d={OVEN_OPEN} fill="none" stroke="#1a1a1a" strokeWidth={18} />
				<path d={OVEN_OPEN} fill="none" stroke="#8d98a2" strokeWidth={5} opacity={0.7} />
			</g>
			{/* porta */}
			<g transform={`translate(960 860) scale(1 ${doorS}) translate(-960 -860)`}>
				<path d={OVEN_OPEN} fill="url(#steelV)" />
				<path d={OVEN_OPEN} fill="url(#shine)" opacity={0.35} />
				<path d="M540,840 V568 Q540,420 690,420 H1230 Q1380,420 1380,568 V840 Z" fill="none" stroke="#5d6872" strokeWidth={6} />
				<rect x={780} y={452} width={360} height={26} rx={13} fill="#3e4851" />
				<rect x={780} y={452} width={360} height={9} rx={4} fill="#fff" opacity={0.4} />
				<ellipse cx={960} cy={640} rx={140} ry={96} fill="#1a0e08" />
				<ellipse cx={960} cy={640} rx={128} ry={84} fill="url(#inside)" opacity={0.85} />
				<ellipse cx={960} cy={640} rx={140} ry={96} fill="none" stroke="#aab4bd" strokeWidth={8} />
			</g>
			{/* porta aberta (laje na frente) */}
			{door > 0.5 && <rect x={500} y={858} width={920} height={10 + 14 * door} rx={4} fill="url(#steelV)" />}
			{/* balcão */}
			<rect x={0} y={900} width={W} height={180} fill="url(#counter)" />
			<rect x={0} y={900} width={W} height={6} fill="#8a5a33" opacity={0.7} />
			<ellipse cx={960} cy={980} rx={760} ry={110} fill="url(#warm)" opacity={0.85 * spill} style={{mixBlendMode: 'screen'}} />
			{/* bandeja saindo */}
			{trayT > 0 && (
				<g transform={`translate(960 ${lerp(720, 842, trayT)}) scale(${lerp(0.62, 1.12, trayT)})`}>
					<rect x={-352} y={-168} width={704} height={400} rx={30} fill="#000" opacity={0.35} filter="url(#blur14)" transform="translate(0 20)" />
					<rect x={-350} y={-190} width={700} height={390} rx={28} fill="url(#steelV)" />
					<rect x={-326} y={-168} width={652} height={346} rx={16} fill="#e6cf9e" />
					<rect x={-326} y={-168} width={652} height={346} rx={16} fill="url(#warm)" opacity={0.35} />
					{stamps.map((s, i) => (
						<g key={i} transform={`translate(${trayPos[i][0]} ${trayPos[i][1]}) scale(.72)`}>
							<ellipse cx={0} cy={104} rx={88} ry={10} fill="#000" opacity={0.2} />
							<Cookie shape={s.shape as ShapeName} baked={clamp(0.55 + trayT * 0.45)} r={100} />
						</g>
					))}
				</g>
			)}
			{/* vapor */}
			{f > TL.marks.trayOut[0] + 6 &&
				[0, 1, 2, 3, 4].map((k) => {
					const base = 700 + k * 130 - 260;
					const age = ((f - 490) * 1.1 + k * 41) % 150;
					const a = clamp(Math.sin((age / 150) * Math.PI)) * 0.5 * prog(f, 490, 540);
					let d = '';
					for (let j = 0; j <= 9; j++) {
						const y = 760 - j * 28 - age * 0.6;
						const x = 960 + (k - 2) * 190 + Math.sin(f * 0.035 + j * 0.65 + k * 1.7) * (8 + j * 4);
						d += (j ? 'L' : 'M') + x.toFixed(1) + ',' + y.toFixed(1);
					}
					return <path key={k} d={d} fill="none" stroke="#fff4e2" strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" opacity={a * 0.5} filter="url(#blur6)" />;
				})}
			<Vignette o={0.6} />
		</g>
	);
};
