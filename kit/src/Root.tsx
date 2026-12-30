import React from 'react';
import {Composition} from 'remotion';
import {Main} from './Main';
import tl from './timeline.json';
// timeline.json is written by scripts/timing.py for the project being built
export const RemotionRoot: React.FC = () => (
  <Composition id="whatif" component={Main} durationInFrames={tl.total} fps={30} width={1080} height={1920} />
);
