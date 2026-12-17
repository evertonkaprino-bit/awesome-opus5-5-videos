import React from 'react';
import {staticFile} from 'remotion';

// Logotipo em 3D: a arte real da marca extrudada em camadas no espaço (CSS 3D),
// com laterais escurecidas, reflexo que varre a face e sombra de contato.
export const Logo3D: React.FC<{
	kind: 'main' | 'badge';
	width: number; // largura da face, em px
	rotY?: number; // graus
	rotX?: number;
	rotZ?: number;
	depth?: number; // espessura da extrusão, em px
	layers?: number;
	shine?: number; // 0..1 posição do reflexo (fora do intervalo = sem reflexo)
	opacity?: number;
	scale?: number;
}> = ({kind, width, rotY = 0, rotX = 0, rotZ = 0, depth = 54, layers = 30, shine = -1, opacity = 1, scale = 1}) => {
	const ratio = kind === 'main' ? 713 / 1400 : 1036 / 1100;
	const height = width * ratio;
	const front = staticFile(`brand/logo_${kind}.png`);
	const sides = [1, 2, 3].map((n) => staticFile(`brand/logo_${kind}_side${n}.png`));
	const imgStyle: React.CSSProperties = {position: 'absolute', left: 0, top: 0, width, height, backfaceVisibility: 'visible'};
	return (
		<div style={{width, height, perspective: 1700, perspectiveOrigin: '50% 45%', opacity, transform: `scale(${scale})`}}>
			<div style={{position: 'relative', width, height, transformStyle: 'preserve-3d', transform: `rotateZ(${rotZ}deg) rotateX(${rotX}deg) rotateY(${rotY}deg)`}}>
				{Array.from({length: layers}).map((_, i) => {
					const k = i / (layers - 1); // 0 = frente, 1 = fundo
					const z = depth / 2 - k * depth;
					return <img key={i} src={sides[Math.min(2, Math.floor(k * 3))]} style={{...imgStyle, transform: `translateZ(${z}px)`}} />;
				})}
				<img src={front} style={{...imgStyle, transform: `translateZ(${depth / 2 + 1}px)`}} />
				{shine >= 0 && shine <= 1 && (
					<div
						style={{
							...imgStyle,
							transform: `translateZ(${depth / 2 + 2}px)`,
							WebkitMaskImage: `url(${front})`,
							WebkitMaskSize: '100% 100%',
							maskImage: `url(${front})`,
							maskSize: '100% 100%',
							background: `linear-gradient(105deg, rgba(255,255,255,0) ${shine * 140 - 40}%, rgba(255,255,255,.7) ${shine * 140 - 25}%, rgba(255,255,255,0) ${shine * 140 - 8}%)`,
						}}
					/>
				)}
			</div>
		</div>
	);
};
