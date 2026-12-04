import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {duration, opacity, audio} from './compositions';

registerRoot(() => <>{[duration, opacity, audio].map((props) => <Composition key={props.id} {...props} />)}</>);
