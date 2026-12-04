import {GroupOpacity} from './GroupOpacity';
import {MobileAudio} from './MobileAudio';
import {SceneDuration} from './SceneDuration';

export const duration = {id: 'SceneDuration', component: SceneDuration, width: 300, height: 120, fps: 30, durationInFrames: 90, defaultProps: {}};
export const opacity = {id: 'GroupOpacity', component: GroupOpacity, width: 120, height: 120, fps: 30, durationInFrames: 30, defaultProps: {}};
export const audio = {id: 'MobileAudio', component: MobileAudio, width: 128, height: 128, fps: 30, durationInFrames: 30, defaultProps: {applyGuard: true}};
