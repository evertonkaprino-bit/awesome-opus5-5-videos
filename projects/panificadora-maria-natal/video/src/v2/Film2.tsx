import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import {Defs} from '../art';
import {SHAPES, easeIn, easeInOut, lerp, prog, C} from '../lib';
import {Captions, T2, VH, VW} from './kit';
import {Coffee, Footage, Hook, Oven, Parade, Wreath} from './scenes2';

const useFonts = () => {
	const [handle] = useState(() => delayRender('fontes'));
	useEffect(() => {
		const faces = [600, 700, 800].map((w) => new FontFace('Nunito', `url(${staticFile(`fonts/nunito-latin-${w}-normal.woff2`)})`, {weight: String(w)}));
		Promise.all(faces.map((f) => f.load()))
			.then((l) => {
				l.forEach((f) => document.fonts.add(f));
				continueRender(handle);
			})
			.catch(() => continueRender(handle));
	}, [handle]);
};

type Stage = (typeof T2.stages)[number];

const clipFor = (s: Stage, i: number, f: number): {def: React.ReactNode; outline: React.ReactNode} | null => {
	const w = s.wipe as any;
	if (!w || f >= w.range[1]) return null;
	if (w.type === 'cutter') {
		const t = prog(f, w.range[0], w.range[1]);
		const sc = lerp(0.35, w.sMax, Math.pow(easeInOut(t), 1.5));
		const tr = `translate(${w.cx} ${w.cy}) rotate(${t * w.spin}) scale(${sc})`;
		const d = SHAPES[w.shape as keyof typeof SHAPES];
		return {
			def: (
				<clipPath id={`cp${i}`} clipPathUnits="userSpaceOnUse">
					<path d={d} transform={tr} />
				</clipPath>
			),
			outline: (
				<g>
					<path d={d} fill="none" stroke="#6b7680" strokeWidth={22} strokeLinejoin="round" vectorEffect="non-scaling-stroke" transform={tr} opacity={0.5} />
					<path d={d} fill="none" stroke="url(#steel)" strokeWidth={13} strokeLinejoin="round" vectorEffect="non-scaling-stroke" transform={tr} />
					<path d={d} fill="none" stroke={C.gold} strokeWidth={3} strokeLinejoin="round" vectorEffect="non-scaling-stroke" transform={`translate(${w.cx} ${w.cy}) rotate(${t * w.spin}) scale(${sc * 0.985})`} opacity={0.9 * (1 - t * 0.5)} />
				</g>
			),
		};
	}
	// faixas: cada faixa da cena nova desliza de um lado
	const n = 6;
	const h = VH / n;
	return {
		def: (
			<clipPath id={`cp${i}`} clipPathUnits="userSpaceOnUse">
				{Array.from({length: n}).map((_, b) => {
					const t = 1 - easeInOut(prog(f, w.range[0] + b * 2, w.range[1] - (n - 1 - b) * 0.6));
					return <rect key={b} x={(b % 2 ? 1 : -1) * VW * 1.02 * t} y={b * h - 1} width={VW} height={h + 2} />;
				})}
			</clipPath>
		),
		outline: null,
	};
};

const SceneOf: React.FC<{id: string; f: number; from: number}> = ({id, f, from}) => {
	switch (id) {
		case 'hook':
			return <Hook f={f} />;
		case 'footA':
			return <Footage f={f} from={from} src="footage/clipA.mp4" />;
		case 'oven':
			return <Oven f={f} from={from} />;
		case 'coffee':
			return <Coffee f={f} />;
		case 'parade':
			return <Parade f={f} />;
		case 'footB':
			return <Footage f={f} from={from} src="footage/clipB.mp4" tint="rgba(255,120,40,0.06)" />;
		default:
			return <Wreath f={f} />;
	}
};

export const Film2: React.FC<{withAudio: boolean}> = ({withAudio}) => {
	useFonts();
	const f = useCurrentFrame();
	// a última cena já totalmente revelada cobre todas as anteriores
	let base = 0;
	T2.stages.forEach((s, i) => {
		const end = s.wipe ? (s.wipe as any).range[1] : 0;
		if (f >= end) base = i;
	});
	const visible = T2.stages.map((s, i) => ({s, i})).filter(({s, i}) => i >= base && f >= (s.wipe ? (s.wipe as any).range[0] : 0));
	const clips = visible.map(({s, i}) => clipFor(s, i, f));
	return (
		<AbsoluteFill style={{backgroundColor: '#000'}}>
			<svg width={0} height={0} style={{position: 'absolute'}}>
				<Defs />
				{clips.map((c, k) => c && <React.Fragment key={k}>{c.def}</React.Fragment>)}
			</svg>
			{visible.map(({s, i}, k) => (
				<div key={s.id} style={{position: 'absolute', left: 0, top: 0, width: VW, height: VH, clipPath: clips[k] ? `url(#cp${i})` : undefined}}>
					<SceneOf id={s.id} f={f} from={s.from} />
				</div>
			))}
			<svg width={VW} height={VH} viewBox={`0 0 ${VW} ${VH}`} style={{position: 'absolute', left: 0, top: 0, pointerEvents: 'none'}}>
				{clips.map((c, k) => c && <React.Fragment key={k}>{c.outline}</React.Fragment>)}
			</svg>
			<div style={{position: 'absolute', left: 0, top: 1380, width: VW, height: 540, background: 'linear-gradient(180deg, rgba(7,13,36,0) 0%, rgba(7,13,36,.62) 45%, rgba(7,13,36,.78) 100%)'}} />
			<Captions f={f} />
			{withAudio && <Audio src={staticFile('audio2.wav')} />}
		</AbsoluteFill>
	);
};
