import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Logo3D} from './logo3d';

export const Test3D: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill style={{background: 'radial-gradient(circle at 50% 40%, #1d2f58, #070d24)'}}>
			<div style={{position: 'absolute', left: 40, top: 520}}>
				<Logo3D kind="main" width={1000} rotY={-40} rotX={8} depth={70} layers={36} shine={0.5} />
			</div>
			<div style={{position: 'absolute', left: 190, top: 1000}}>
				<Logo3D kind="badge" width={700} rotY={28} rotX={-6} depth={60} layers={34} shine={0.6} />
			</div>
		</AbsoluteFill>
	);
};
