import React from 'react';
import {AbsoluteFill, Sequence, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';

function Tile({left}) {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const opacity = interpolate(frame, [durationInFrames - 10, durationInFrames - 1], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return <div style={{position: 'absolute', left, width: 150, height: 120, backgroundColor: 'white', opacity}} />;
}

export function SceneDuration() {
  return (
    <div style={{position: 'absolute', inset: 0, backgroundColor: 'black'}}>
      <Sequence from={10} durationInFrames={30}>
        <Tile left={0} />
        <AbsoluteFill>
          <Tile left={150} />
        </AbsoluteFill>
      </Sequence>
    </div>
  );
}
