import React from 'react';
import {Composition} from 'remotion';
import {MarcelVersus,FPS,DURATION} from './Composition';
export const RemotionRoot:React.FC=()=>(<Composition id="MarcelVersus" component={MarcelVersus} durationInFrames={DURATION} fps={FPS} width={1080} height={1920}/>);
