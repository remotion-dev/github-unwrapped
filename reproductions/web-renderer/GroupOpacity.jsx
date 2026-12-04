import React from 'react';

const square = {position: 'absolute', inset: 20, backgroundColor: '#f6d771'};

export function GroupOpacity() {
  return (
    <div style={{position: 'relative', width: 120, height: 120, backgroundColor: '#102844'}}>
      <div style={square} />
      <div style={{position: 'absolute', inset: 0, opacity: 0.5, backgroundColor: 'black'}}>
        <div style={square} />
      </div>
    </div>
  );
}
