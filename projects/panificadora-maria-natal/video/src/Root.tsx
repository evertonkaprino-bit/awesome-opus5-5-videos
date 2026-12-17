import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, Composition, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import {Defs} from './art';
import {Line} from './common';
import {FPS, H, TL, W} from './lib';
import {Film} from './film';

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

const Main: React.FC<{withAudio: boolean}> = ({withAudio}) => {
	useFonts();
	const f = useCurrentFrame();
	return (
		<AbsoluteFill style={{backgroundColor: '#000'}}>
			<svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', left: 0, top: 0}}>
				<Defs />
				<Film f={f} />
			</svg>
			{TL.lines.map((l, i) => (
				<Line key={i} f={f} text={l.text} a={l.in} b={l.out} y={l.y} />
			))}
			{withAudio && <Audio src={staticFile('audio.wav')} />}
		</AbsoluteFill>
	);
};

export const RemotionRoot: React.FC = () => (
	<>
		<Composition id="Natal" component={Main} durationInFrames={TL.duration} fps={FPS} width={W} height={H} defaultProps={{withAudio: true}} />
		<Composition id="NatalMudo" component={Main} durationInFrames={TL.duration} fps={FPS} width={W} height={H} defaultProps={{withAudio: false}} />
	</>
);
