import React from 'react';
import {Audio} from '@remotion/media';
import {Sequence, staticFile} from 'remotion';

export function MobileAudio({applyGuard}) {
  const android = navigator.userAgent.includes('Android');
  return (
    <div style={{position: 'absolute', inset: 0, backgroundColor: '#191919'}}>
      <Audio src={staticFile('background-330hz.wav')} />
      {applyGuard && android ? null : (
        <Sequence from={6}>
          <Audio src={staticFile('landing-880hz.wav')} trimBefore={3} />
        </Sequence>
      )}
    </div>
  );
}
