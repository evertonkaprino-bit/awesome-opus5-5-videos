import React from 'react';
import {Defs, Sparkle} from './art';
import {FlourStream, Snow, Vignette} from './common';
import {C, FONT, H, W, clamp, easeInOut, easeOut, lerp, prog, rnd} from './lib';

// ===================== S1 — peneira de farinha (0–60) =====================
export const S1: React.FC<{f: number}> = ({f}) => {
	const shake = Math.sin(f * 1.9) * 5 + Math.sin(f * 3.7) * 2;
	const grow = easeOut(prog(f, 0, 62));
	return (
		<g>
			<defs>
				<linearGradient id="boardG" x1="0" y1="0" x2="1" y2="1">
					<stop offset="0" stopColor="#6a4325" />
					<stop offset="0.5" stopColor="#4b2f1b" />
					<stop offset="1" stopColor="#2a1a0e" />
				</linearGradient>
				<radialGradient id="mound" cx="0.45" cy="0.2" r="0.9">
					<stop offset="0" stopColor="#ffffff" />
					<stop offset="0.6" stopColor="#f3ead8" />
					<stop offset="1" stopColor="#cbbd9f" />
				</radialGradient>
				<radialGradient id="lightTop" cx="0.5" cy="0.1" r="0.8">
					<stop offset="0" stopColor="#ffd9a0" stopOpacity={0.5} />
					<stop offset="1" stopColor="#ffd9a0" stopOpacity={0} />
				</radialGradient>
			</defs>
			<rect width={W} height={H} fill="url(#boardG)" />
			{Array.from({length: 16}).map((_, i) => (
				<path key={i} d={`M0,${40 + i * 70} C500,${30 + i * 70 + rnd(i) * 30} 1300,${60 + i * 70 - rnd(i + 3) * 30} ${W},${40 + i * 70}`} fill="none" stroke="#1d1108" strokeWidth={2 + rnd(i * 2) * 3} opacity={0.35} />
			))}
			<rect width={W} height={H} fill="url(#lightTop)" />
			{/* monte de farinha */}
			<g>
				<ellipse cx={960} cy={952} rx={150 + grow * 330} ry={26 + grow * 60} fill="#000" opacity={0.35} />
				<path d={`M${960 - 140 - grow * 330},948 C${960 - 100 - grow * 200},${900 - grow * 120} ${960 - 40},${850 - grow * 130} 960,${846 - grow * 134} C${960 + 40},${850 - grow * 130} ${960 + 100 + grow * 200},${900 - grow * 120} ${960 + 140 + grow * 330},948 C${960 + 60},${972} ${960 - 60},${972} ${960 - 140 - grow * 330},948Z`} fill="url(#mound)" />
				<ellipse cx={940} cy={880 - grow * 70} rx={70 + grow * 120} ry={10 + grow * 24} fill="#fff" opacity={0.55} filter="url(#blur6)" />
			</g>
			<FlourStream f={f} />
			{/* peneira */}
			<g transform={`translate(${shake} ${Math.sin(f * 2.3) * 2})`}>
				<path d="M708,-60 H1212 L1236,200 H684 Z" fill="url(#steel)" />
				<path d="M708,-60 H1212 L1236,200 H684 Z" fill="url(#shine)" opacity={0.35} />
				<rect x={668} y={186} width={584} height={44} rx={10} fill="url(#steelV)" />
				<rect x={668} y={186} width={584} height={8} rx={4} fill="#fff" opacity={0.5} />
				<path d="M1232,40 C1380,30 1470,70 1456,150 C1448,190 1400,210 1342,206" fill="none" stroke="url(#steelV)" strokeWidth={40} strokeLinecap="round" />
				<path d="M1232,40 C1380,30 1470,70 1456,150" fill="none" stroke="#fff" strokeWidth={5} opacity={0.35} strokeLinecap="round" />
				<rect x={648} y={78} width={48} height={22} rx={11} fill="#7a8791" />
			</g>
			<Vignette o={0.6} />
		</g>
	);
};

// ===================== S2 — fachada à noite (60–216) =====================
const Bulb: React.FC<{x: number; y: number; k: number}> = ({x, y, k}) => (
	<g>
		<circle cx={x} cy={y} r={20 * k} fill="url(#warm)" opacity={0.85 * k} />
		<circle cx={x} cy={y} r={6.5} fill={k > 0.4 ? '#fff0b8' : '#7a6a3c'} />
	</g>
);

export const S2: React.FC<{f: number}> = ({f}) => {
	const cam = 1 + 0.07 * easeInOut(prog(f, 56, 216));
	const signOn = prog(f, 94, 99);
	const flick = f >= 94 && f < 104 ? (f % 3 === 0 ? 0.55 : 1) : 1;
	const signK = signOn * flick;
	const bulbs = Array.from({length: 23}).map((_, i) => {
		const x = 450 + i * (1020 / 22);
		const phase = ((f - 70) / 7.5 - i * 0.55) % 3;
		const on = f < 70 ? 0 : clamp(1 - Math.abs(((phase + 3) % 3) - 0.0) * 0.9) * 0.55 + 0.45;
		return <Bulb key={i} x={x} y={556 + Math.sin(i * 1.1) * 3} k={f < 70 ? 0.15 : on} />;
	});
	return (
		<g transform={`translate(960 640) scale(${cam}) translate(-960 -640)`}>
			<defs>
				<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor={C.night0} />
					<stop offset="0.55" stopColor={C.night1} />
					<stop offset="1" stopColor={C.night2} />
				</linearGradient>
				<linearGradient id="snowG" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#dfe8f6" />
					<stop offset="1" stopColor="#8ea4c8" />
				</linearGradient>
				<linearGradient id="wallG" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#3a4f73" />
					<stop offset="1" stopColor="#2a3a58" />
				</linearGradient>
				<linearGradient id="winG" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#ffd98a" />
					<stop offset="1" stopColor="#f08a30" />
				</linearGradient>
			</defs>
			<rect x={-100} y={-60} width={W + 200} height={H + 120} fill="url(#sky)" />
			{Array.from({length: 46}).map((_, i) => (
				<circle key={i} cx={rnd(i * 3) * W} cy={rnd(i * 5) * 420} r={0.8 + rnd(i) * 1.5} fill="#fff" opacity={0.35 + 0.4 * rnd(i * 7) * (0.7 + 0.3 * Math.sin(f * 0.05 + i))} />
			))}
			<circle cx={1640} cy={160} r={120} fill="url(#soft)" opacity={0.18} />
			<circle cx={1640} cy={160} r={46} fill="#f6f1de" />
			<circle cx={1626} cy={150} r={46} fill="#14264a" opacity={0.0} />
			{/* telhados ao fundo */}
			<path d="M-100,700 L120,560 L300,660 L470,520 L640,640 L1500,640 L1660,540 L1820,640 L2020,580 V900 H-100Z" fill="#0d1836" />
			<g fill="#ffcf7a" opacity={0.7}>
				{[[150, 640], [210, 650], [1700, 620], [1760, 650], [330, 700]].map(([x, y], i) => (
					<rect key={i} x={x} y={y} width={16} height={20} rx={2} opacity={0.5 + 0.4 * Math.sin(i * 2 + f * 0.02)} />
				))}
			</g>
			{/* poste de luz */}
			<g>
				<rect x={262} y={470} width={10} height={420} fill="#0c1228" />
				<path d="M267,470 q-18,-34 -42,-30" stroke="#0c1228" strokeWidth={8} fill="none" />
				<circle cx={222} cy={450} r={74} fill="url(#warm)" opacity={0.5} />
				<circle cx={222} cy={448} r={11} fill="#fff0b8" />
			</g>
			{/* fachada */}
			<rect x={380} y={330} width={1160} height={560} fill="url(#wallG)" />
			<rect x={380} y={330} width={1160} height={14} fill="#1c2840" />
			<path d="M370,318 H1550 q10,-30 -10,-48 H380 q-20,18 -10,48Z" fill="#e9f1ff" />
			<ellipse cx={460} cy={278} rx={60} ry={14} fill="#e9f1ff" />
			<ellipse cx={1380} cy={276} rx={90} ry={12} fill="#f4f8ff" />
			{/* letreiro */}
			<g>
				<rect x={600} y={350} width={720} height={104} rx={16} fill="#133f30" stroke={C.gold} strokeWidth={5} opacity={0.5 + 0.5 * signK} />
				<rect x={600} y={350} width={720} height={104} rx={16} fill="url(#warm)" opacity={0.0} />
				<ellipse cx={960} cy={402} rx={500} ry={90} fill="url(#warm)" opacity={0.22 * signK} />
				<text x={960} y={422} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={56} letterSpacing={3} fill={signK > 0.5 ? C.cream : '#79907f'} opacity={0.55 + 0.45 * signK}>
					PANIFICADORA MARIA
				</text>
			</g>
			{/* toldo listrado */}
			<g>
				{Array.from({length: 16}).map((_, i) => {
					const x = 420 + i * 70;
					return (
						<g key={i}>
							<path d={`M${x},470 h70 v50 a35,24 0 0 1 -70,0Z`} fill={i % 2 ? '#f7ecd8' : C.red} />
						</g>
					);
				})}
				<rect x={420} y={462} width={1120} height={14} fill="#00000040" />
			</g>
			{bulbs}
			{/* vitrine */}
			<g>
				<rect x={460} y={560} width={580} height={290} rx={10} fill="#1a1208" />
				<rect x={476} y={576} width={548} height={258} rx={6} fill="url(#winG)" />
				<ellipse cx={750} cy={705} rx={420} ry={200} fill="url(#warm)" opacity={0.55} />
				{/* prateleiras com pães */}
				{[640, 740].map((y, k) => (
					<g key={y}>
						<rect x={484} y={y} width={532} height={8} fill="#6a3d16" />
						{Array.from({length: 7}).map((_, i) => (
							<ellipse key={i} cx={534 + i * 74 + (k ? 20 : 0)} cy={y - 16} rx={28} ry={17} fill={k ? '#b9692a' : '#cf8a3d'} />
						))}
					</g>
				))}
				<path d="M476,576 Q750,600 1024,576" stroke="#3a1f0c" strokeWidth={4} fill="none" opacity={0.4} />
				<rect x={460} y={560} width={580} height={290} rx={10} fill="none" stroke="#2c1a0b" strokeWidth={16} />
				<rect x={452} y={846} width={596} height={16} rx={6} fill="#e9f1ff" />
			</g>
			{/* porta com coroa */}
			<g>
				<rect x={1110} y={560} width={250} height={330} rx={8} fill="#2c1a0b" />
				<rect x={1126} y={576} width={218} height={150} rx={6} fill="url(#winG)" opacity={0.9} />
				<rect x={1126} y={736} width={218} height={140} rx={6} fill="#1e5a45" />
				<circle cx={1330} cy={800} r={7} fill={C.gold} />
				<g transform="translate(1235 650)">
					<circle r={44} fill="none" stroke={C.pine} strokeWidth={22} />
					<circle r={44} fill="none" stroke={C.pineHi} strokeWidth={6} strokeDasharray="6 12" />
					<path d="M0,36 l-12,22 l12,-8 l12,8 z" fill={C.red} />
					<circle cx={0} cy={44} r={9} fill={C.red} />
				</g>
			</g>
			{/* chão de neve + luz */}
			<path d="M-100,872 C300,850 700,880 1000,860 C1400,840 1700,876 2020,858 V1180 H-100Z" fill="url(#snowG)" />
			<ellipse cx={760} cy={930} rx={420} ry={90} fill="url(#warm)" opacity={0.5} />
			<ellipse cx={1240} cy={930} rx={240} ry={60} fill="url(#warm)" opacity={0.35} />
			<Snow f={f} start={60} fadeIn={14} />
			<Vignette o={0.5} />
		</g>
	);
};
