import React from 'react';
import {CutterWipe} from './common';
import {S1, S2} from './s1s2';
import {S3, S4} from './s3s4';
import {S5} from './s5s6';
import {TL, W, H, prog, easeOut, easeIn} from './lib';

const Bands: React.FC<{f: number; range: [number, number]}> = ({f, range}) => (
	<g>
		{Array.from({length: 5}).map((_, i) => {
			const t = easeIn(prog(f, range[0] + i * 2, range[1] - 2 + i * 0.0));
			const dx = (i % 2 ? 1 : -1) * W * 1.05 * t;
			return (
				<g key={i}>
					<clipPath id={`band${i}`}>
						<rect x={0} y={i * 216} width={W} height={216} />
					</clipPath>
					<g clipPath={`url(#band${i})`}>
						<g transform={`translate(${dx} 0)`}>
							<S4 f={f} />
						</g>
					</g>
				</g>
			);
		})}
	</g>
);

export const Film: React.FC<{f: number}> = ({f}) => {
	const m = TL.marks;
	let scene: React.ReactNode;
	if (f < m.cutToSnow) scene = <S1 f={f} />;
	else if (f < m.starWipe[1])
		scene = (
			<>
				{f >= m.starWipe[0] && <S3 f={f} />}
				<CutterWipe f={f} range={m.starWipe as [number, number]} shape="star" cx={750} cy={690} sMax={46} id="wStar">
					<S2 f={f} />
				</CutterWipe>
			</>
		);
	else if (f < m.treeWipe[1])
		scene = (
			<>
				{f >= m.treeWipe[0] && <S4 f={f} />}
				<CutterWipe f={f} range={m.treeWipe as [number, number]} shape="tree" cx={960} cy={560} sMax={110} spin={40} id="wTree">
					<S3 f={f} />
				</CutterWipe>
			</>
		);
	else if (f < m.bands[0]) scene = <S4 f={f} />;
	else if (f < m.bands[1])
		scene = (
			<>
				<S5 f={f} />
				<Bands f={f} range={m.bands as [number, number]} />
			</>
		);
	else scene = <S5 f={f} />;
	const puff = Math.max(0, 1 - Math.abs(f - m.cutToSnow) / 11);
	return (
		<>
			{scene}
			{puff > 0 && (
				<g>
					<ellipse cx={960} cy={560} rx={1100} ry={760} fill="url(#soft)" opacity={0.95 * easeOut(puff)} />
				</g>
			)}
		</>
	);
};
