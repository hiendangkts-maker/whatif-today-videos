import React from 'react';
import {AbsoluteFill, Sequence, staticFile} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import tl from './timeline.json';
import {SCENES} from './scenes3d';
import {Tag, StatCard, Onomato, Bubble, BigText, Flash, Subtitles, Peephole, Vignette, RuleCard, Choice} from './ui';

const fontCss = ['800', '600'].map((w) => `
@font-face{font-family:'BVP';font-weight:${w};src:url(${staticFile(`bvp-${w}.woff2`)}) format('woff2');unicode-range:U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB;}
@font-face{font-family:'BVP';font-weight:${w};src:url(${staticFile(`bvp-${w}-latin.woff2`)}) format('woff2');unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+2074,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD;}`).join('');

// One persistent ThreeCanvas for the whole video (one canvas per shot causes blank/tiled frames).
// Shots are swapped inside it with <Sequence layout="none">. 2D overlays sit on top.
export const Main: React.FC = () => (
  <AbsoluteFill style={{fontFamily: 'BVP, sans-serif', background: '#000', overflow: 'hidden'}}>
    <style>{fontCss}</style>
    <ThreeCanvas width={1080} height={1920} shadows camera={{fov: 35, near: 0.1, far: 400}} gl={{antialias: true, preserveDrawingBuffer: true}}>
      {tl.shots.map((s: any, i: number) => {
        const Scene = SCENES[s.scene];
        if (!Scene) throw new Error(`Unknown scene "${s.scene}" in shot ${i}`);
        return <Sequence key={i} from={s.from} durationInFrames={s.dur} layout="none"><Scene shot={s} dur={s.dur} /></Sequence>;
      })}
    </ThreeCanvas>
    {tl.shots.map((s: any, i: number) => (
      <Sequence key={i} from={s.from} durationInFrames={s.dur}>
        {s.vig && <Vignette strength={typeof s.vig === 'number' ? s.vig : 0.75} />}
        {s.peep && <Peephole />}
        {s.flash && <Flash />}
        {s.tag && <Tag text={s.tag} color={s.tagColor} />}
        {s.hud && <StatCard {...s.hud} color={s.hudColor} dur={s.dur} top={s.hudTop ?? 360} />}
        {s.bubble && <Bubble text={s.bubble} y={380} />}
        {s.onomato && <Onomato text={s.onomato} />}
        {s.big && <BigText text={s.big} />}
        {s.rule && <RuleCard n={s.rule.n} text={s.rule.text} />}
        {s.choice && <Choice options={s.choice} />}
      </Sequence>
    ))}
    <Subtitles words={tl.words} />
  </AbsoluteFill>
);
