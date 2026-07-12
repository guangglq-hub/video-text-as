// Sound effect wrapper — plays a short audio at a specific frame
import { Audio, staticFile } from 'remotion';
import { Sequence } from 'remotion';

export type SfxName = 'pop' | 'click' | 'whoosh' | 'impact' | 'type' | 'ding' | 'swoosh';

export interface SfxProps {
  name: SfxName;
  frame: number;       // absolute frame to play at
  volume?: number;     // 0–1, default 0.3
  pitch?: number;      // 0.5–2, default 1
}

const DEFAULTS: Record<SfxName, number> = {
  pop: 0.82,
  click: 0.70,
  whoosh: 0.86,
  impact: 0.92,
  type: 0.72,
  ding: 0.78,
  swoosh: 0.84,
};

const VARIANTS: Record<SfxName, string[]> = {
  pop: ['pop.wav'],
  click: ['click.wav', 'click_alt1.wav', 'click_alt2.wav'],
  whoosh: ['whoosh.wav', 'whoosh_alt1.wav', 'whoosh_alt2.wav'],
  impact: ['impact.wav', 'impact_alt1.wav', 'impact_alt2.wav'],
  type: ['type.wav'],
  ding: ['ding.wav', 'ding_alt1.wav'],
  swoosh: ['swoosh.wav', 'swoosh_alt1.wav'],
};

const hash = (s: string): number => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h >>> 0);
};

export const SFX: React.FC<SfxProps> = ({ name, frame, volume, pitch }) => {
  const vol = volume ?? DEFAULTS[name] ?? 0.3;
  const variants = VARIANTS[name] ?? [`${name}.wav`];
  const variant = variants[hash(`${name}-${frame}`) % variants.length];
  const autoPitch = 0.95 + (hash(`${name}-${frame}-p`) % 11) / 100; // 0.95~1.05 subtle variation
  return (
    <Sequence from={Math.max(0, frame)}>
      <Audio
        src={staticFile(`sfx/${variant}`)}
        volume={vol}
        toneFrequency={pitch ?? autoPitch}
      />
    </Sequence>
  );
};

// Convenience: render multiple SFX at once
export const SFXGroup: React.FC<{ sounds: SfxProps[] }> = ({ sounds }) => (
  <>{sounds.map((s, i) => <SFX key={i} {...s} />)}</>
);
