import { OffthreadVideo, staticFile } from 'remotion';
import type { CSSProperties } from 'react';

interface BgProps {
  src: string | null;
  style?: CSSProperties;
}

export const BackgroundVideo: React.FC<BgProps> = ({ src, style }) => {
  if (src) {
    return (
      <OffthreadVideo
        src={staticFile(src)}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          ...style,
        }}
        muted
      />
    );
  }

  // No bg video: dark gradient
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        background: 'linear-gradient(180deg, #08080d 0%, #0f0f19 45%, #0a0a14 100%)',
        ...style,
      }}
    />
  );
};
