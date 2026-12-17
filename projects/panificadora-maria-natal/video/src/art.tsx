import React from 'react';
import {C, SHAPES, ShapeName, rnd} from './lib';

// ---------- biscoito (cru → assado) ----------
const mix = (a: string, b: string, t: number) => {
	const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
	const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
	return '#' + pa.map((v, i) => Math.round(v + (pb[i] - v) * t).toString(16).padStart(2, '0')).join('');
};

export const Cookie: React.FC<{shape: ShapeName; baked?: number; r?: number}> = ({shape, baked = 0, r = 100}) => {
	const d = SHAPES[shape];
	const fill = mix(C.dough, C.crust, baked);
	const edge = mix(C.doughDark, C.crustDark, baked);
	const s = r / 100;
	return (
		<g transform={`scale(${s})`}>
			<path d={d} fill={edge} stroke={edge} strokeWidth={16} strokeLinejoin="round" transform="translate(0,5)" />
			<path d={d} fill={fill} stroke={fill} strokeWidth={14} strokeLinejoin="round" />
			<path d={d} fill="none" stroke={mix('#fff0cf', '#e3a85a', baked)} strokeWidth={3} strokeLinejoin="round" opacity={0.7} transform="scale(.9)" />
			<path d={d} fill="none" stroke={C.cream} strokeWidth={4.5} strokeLinecap="round" strokeDasharray="0 11" strokeLinejoin="round" transform="scale(.74)" opacity={0.95} />
			{shape === 'man' && (
				<g fill={C.red}>
					<circle cx={0} cy={-6} r={6} />
					<circle cx={0} cy={22} r={6} />
					<circle cx={-9} cy={-76} r={3.5} fill="#3b2412" />
					<circle cx={9} cy={-76} r={3.5} fill="#3b2412" />
				</g>
			)}
			{shape === 'tree' && (
				<g>
					<circle cx={-14} cy={10} r={5} fill={C.red} />
					<circle cx={16} cy={34} r={5} fill={C.gold} />
					<circle cx={-24} cy={44} r={4.5} fill={C.gold} />
				</g>
			)}
			{shape === 'star' && <circle cx={0} cy={6} r={9} fill={C.gold} opacity={0.9} />}
		</g>
	);
};

// ---------- pães e doces (caixa ~ 200×200, centro 0,0) ----------
export const Panettone: React.FC = () => (
	<g>
		<ellipse cx={0} cy={84} rx={74} ry={12} fill="#000" opacity={0.28} />
		<path d="M-62,10 C-70,-60 -34,-96 0,-96 C34,-96 70,-60 62,10 Z" fill="#d79a4a" />
		<path d="M-62,10 C-70,-60 -34,-96 0,-96 C34,-96 70,-60 62,10 Z" fill="url(#shine)" opacity={0.55} />
		<path d="M-34,-64 L34,-64 M-52,-34 L52,-34 M-14,-84 L-48,6 M16,-84 L50,6 M-44,-76 L-58,-14 M44,-76 L58,-14" stroke="#a96a27" strokeWidth={4} strokeLinecap="round" opacity={0.8} />
		<g fill="#fff6e4" opacity={0.9}>
			<path d="M-46,-50 q8,-10 16,0 q8,-10 16,0 q8,-10 16,0 q8,-10 16,0 q8,-10 14,0 l-6,12 h-70 z" />
		</g>
		<rect x={-64} y={4} width={128} height={78} rx={6} fill={C.red} />
		<g fill="none" stroke="#e5495b" strokeWidth={5} opacity={0.65}>
			{[-48, -32, -16, 0, 16, 32, 48].map((x) => (
				<path key={x} d={`M${x},6 V80`} />
			))}
		</g>
		<rect x={-64} y={34} width={128} height={14} fill={C.gold} />
		<path d="M-64,4 H64" stroke="#7d111c" strokeWidth={3} />
	</g>
);

export const Loaf: React.FC = () => (
	<g>
		<ellipse cx={0} cy={58} rx={96} ry={13} fill="#000" opacity={0.28} />
		<path d="M-96,24 C-100,-40 -52,-70 0,-70 C52,-70 100,-40 96,24 C96,50 60,58 0,58 C-60,58 -96,50 -96,24 Z" fill="#c9803a" />
		<path d="M-96,24 C-100,-40 -52,-70 0,-70 C52,-70 100,-40 96,24 C96,50 60,58 0,58 C-60,58 -96,50 -96,24 Z" fill="url(#shine)" opacity={0.6} />
		{[-52, -4, 44].map((x) => (
			<path key={x} d={`M${x - 16},-42 Q${x + 4},-48 ${x + 22},-10`} fill="none" stroke="#f2cf92" strokeWidth={9} strokeLinecap="round" />
		))}
		<g fill="#fffaf0" opacity={0.65}>
			{[-70, -38, 8, 36, 70, -14].map((x, i) => (
				<circle key={i} cx={x} cy={-38 + (i % 3) * 14} r={2.6} />
			))}
		</g>
	</g>
);

export const Ring: React.FC = () => (
	<g>
		<ellipse cx={0} cy={84} rx={86} ry={11} fill="#000" opacity={0.26} />
		<circle r={86} fill="#b9722f" />
		<circle r={86} fill="url(#shine)" opacity={0.5} />
		<circle r={38} fill="#1a0f08" opacity={0.0} />
		{Array.from({length: 14}).map((_, i) => {
			const a = (i / 14) * Math.PI * 2;
			return <ellipse key={i} cx={62 * Math.cos(a)} cy={62 * Math.sin(a)} rx={22} ry={9} transform={`rotate(${(a * 180) / Math.PI + 30} ${62 * Math.cos(a)} ${62 * Math.sin(a)})`} fill="#e0a05a" opacity={0.75} />;
		})}
		<circle r={34} fill="#2b1a0f" />
		<circle r={34} fill="none" stroke="#8d541f" strokeWidth={6} />
		{Array.from({length: 12}).map((_, i) => (
			<circle key={i} cx={64 * Math.cos(i * 0.52 + 0.3)} cy={64 * Math.sin(i * 0.52 + 0.3)} r={4.5} fill={i % 2 ? C.red : '#2f7a4e'} />
		))}
	</g>
);

export const Rabanada: React.FC = () => (
	<g>
		<ellipse cx={0} cy={72} rx={80} ry={11} fill="#000" opacity={0.26} />
		<rect x={-76} y={-66} width={152} height={132} rx={30} fill="#c47a31" />
		<rect x={-68} y={-58} width={136} height={116} rx={26} fill="#e2a24d" />
		<rect x={-68} y={-58} width={136} height={116} rx={26} fill="url(#shine)" opacity={0.4} />
		<g fill="#fffaf0">
			{Array.from({length: 26}).map((_, i) => (
				<circle key={i} cx={-60 + rnd(i * 3.1) * 120} cy={-50 + rnd(i * 7.7) * 100} r={2 + rnd(i) * 2.4} opacity={0.9} />
			))}
		</g>
		<path d="M-40,-20 q40,-18 80,0" fill="none" stroke="#8b4b17" strokeWidth={5} strokeLinecap="round" opacity={0.6} />
		<path d="M-30,12 q34,-14 66,2" fill="none" stroke="#8b4b17" strokeWidth={5} strokeLinecap="round" opacity={0.5} />
	</g>
);

export const Sonho: React.FC = () => (
	<g>
		<ellipse cx={0} cy={70} rx={84} ry={11} fill="#000" opacity={0.26} />
		<ellipse cx={0} cy={6} rx={88} ry={64} fill="#c98a3c" />
		<ellipse cx={0} cy={-6} rx={78} ry={54} fill="#e3a458" />
		<ellipse cx={0} cy={-8} rx={64} ry={42} fill="#fff4de" />
		<ellipse cx={0} cy={-8} rx={64} ry={42} fill="url(#shine)" opacity={0.5} />
		<ellipse cx={0} cy={-6} rx={22} ry={13} fill="#6b3e1b" />
		{[-40, -18, 24, 46, 6, -52].map((x, i) => (
			<rect key={i} x={x} y={-38 + (i % 4) * 14} width={9} height={3.4} rx={1.7} fill={i % 2 ? C.red : '#2f7a4e'} transform={`rotate(${i * 40} ${x} ${-38 + (i % 4) * 14})`} />
		))}
	</g>
);

export const KIND: Record<string, React.FC> = {
	panettone: Panettone,
	loaf: Loaf,
	ring: Ring,
	rabanada: Rabanada,
	sonho: Sonho,
};

export const Food: React.FC<{kind: string; baked?: number}> = ({kind, baked = 1}) => {
	if (kind.startsWith('cookie:')) return <Cookie shape={kind.slice(7) as ShapeName} baked={baked} r={92} />;
	const Comp = KIND[kind] ?? Loaf;
	return <Comp />;
};

// ---------- defs globais ----------
export const Defs: React.FC = () => (
	<defs>
		<linearGradient id="shine" x1="0" y1="0" x2="1" y2="1">
			<stop offset="0" stopColor="#fff" stopOpacity={0.55} />
			<stop offset="0.45" stopColor="#fff" stopOpacity={0} />
			<stop offset="1" stopColor="#000" stopOpacity={0.3} />
		</linearGradient>
		<linearGradient id="steel" x1="0" y1="0" x2="1" y2="0">
			<stop offset="0" stopColor="#8d98a2" />
			<stop offset="0.28" stopColor="#e3e9ee" />
			<stop offset="0.6" stopColor="#8a959f" />
			<stop offset="1" stopColor="#b9c3cb" />
		</linearGradient>
		<linearGradient id="steelV" x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stopColor="#e3e9ee" />
			<stop offset="0.5" stopColor="#9aa5af" />
			<stop offset="1" stopColor="#6b7680" />
		</linearGradient>
		<radialGradient id="soft">
			<stop offset="0" stopColor="#fff" stopOpacity={1} />
			<stop offset="1" stopColor="#fff" stopOpacity={0} />
		</radialGradient>
		<radialGradient id="warm">
			<stop offset="0" stopColor="#ffd27a" stopOpacity={0.95} />
			<stop offset="0.5" stopColor="#ff9a3c" stopOpacity={0.45} />
			<stop offset="1" stopColor="#ff7a1f" stopOpacity={0} />
		</radialGradient>
		<filter id="blur6" x="-20%" y="-20%" width="140%" height="140%">
			<feGaussianBlur stdDeviation="6" />
		</filter>
		<filter id="blur14" x="-30%" y="-30%" width="160%" height="160%">
			<feGaussianBlur stdDeviation="14" />
		</filter>
		<filter id="blur3" x="-20%" y="-20%" width="140%" height="140%">
			<feGaussianBlur stdDeviation="2.2" />
		</filter>
	</defs>
);

// ---------- ramo de pinheiro ----------
export const Sprig: React.FC<{seed: number; len?: number}> = ({seed, len = 120}) => {
	const greens = [C.pineDark, C.pine, C.pineHi, '#356b4d'];
	return (
		<g>
			{Array.from({length: 11}).map((_, i) => {
				const t = i / 10;
				const side = i % 2 ? 1 : -1;
				const a = side * (28 + rnd(seed + i) * 20);
				return <ellipse key={i} cx={(t - 0.5) * len} cy={0} rx={30 + rnd(seed + i * 2) * 10} ry={7.5} fill={greens[(i + seed) % 4]} transform={`rotate(${a} ${(t - 0.5) * len} 0) translate(${(t - 0.5) * len * 0 + 18 * side} 0)`} />;
			})}
		</g>
	);
};

export const Bow: React.FC = () => (
	<g>
		<path d="M0,0 C-30,-70 -120,-76 -128,-30 C-134,6 -70,22 0,0 Z" fill={C.red} />
		<path d="M0,0 C30,-70 120,-76 128,-30 C134,6 70,22 0,0 Z" fill={C.red} />
		<path d="M-6,-6 C-40,-52 -100,-52 -108,-28" fill="none" stroke={C.redHi} strokeWidth={6} strokeLinecap="round" opacity={0.8} />
		<path d="M6,-6 C40,-52 100,-52 108,-28" fill="none" stroke={C.redHi} strokeWidth={6} strokeLinecap="round" opacity={0.8} />
		<path d="M-8,6 L-52,112 L-22,100 L-6,128 L12,22 Z" fill="#8c1624" />
		<path d="M8,6 L52,112 L22,100 L6,128 L-12,22 Z" fill="#a41a2a" />
		<ellipse cx={0} cy={2} rx={22} ry={26} fill="#c52a3c" />
		<ellipse cx={-5} cy={-4} rx={8} ry={11} fill="#e8556a" opacity={0.7} />
	</g>
);

export const Candle: React.FC<{flame: number; lit: number}> = ({flame, lit}) => (
	<g>
		<ellipse cx={0} cy={0} rx={150 * lit} ry={150 * lit} fill="url(#warm)" opacity={0.55 * lit} />
		<rect x={-24} y={-8} width={48} height={110} rx={9} fill="#fff1d6" />
		<rect x={-24} y={-8} width={48} height={110} rx={9} fill="url(#shine)" opacity={0.5} />
		<ellipse cx={0} cy={-8} rx={24} ry={7} fill="#ffe6bb" />
		<rect x={-2} y={-22} width={4} height={15} rx={2} fill="#2b1a0f" />
		<g opacity={lit} transform={`translate(${Math.sin(flame * 0.9) * 1.6} 0) scale(${1 + Math.sin(flame * 1.7) * 0.05})`}>
			<path d="M0,-70 C16,-48 18,-34 0,-22 C-18,-34 -16,-48 0,-70 Z" fill="#ff9a3c" />
			<path d="M0,-56 C9,-42 10,-34 0,-26 C-10,-34 -9,-42 0,-56 Z" fill="#ffe08a" />
		</g>
	</g>
);

export const Sparkle: React.FC<{x: number; y: number; s: number; o: number; rot?: number}> = ({x, y, s, o, rot = 0}) => (
	<path
		d="M0,-1 C.12,-.2 .2,-.12 1,0 C.2,.12 .12,.2 0,1 C-.12,.2 -.2,.12 -1,0 C-.2,-.12 -.12,-.2 0,-1Z"
		fill={C.flour}
		opacity={o}
		transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}
	/>
);
