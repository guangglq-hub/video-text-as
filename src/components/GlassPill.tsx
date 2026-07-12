import type { CSSProperties, ReactNode } from 'react';

interface GlassPillProps {
  children: ReactNode;
  fill: string;
  textColor: string;
  borderColor?: string;
  padX?: number;
  padY?: number;
  borderRadius?: number;
  style?: CSSProperties;
}

// Apple-style glassmorphism pill.
// Real backdrop-filter blur, multi-layer shadow, refined highlight.
export const GlassPill: React.FC<GlassPillProps> = ({
  children,
  fill,
  textColor,
  borderColor = 'rgba(255,255,255,0.24)',
  padX = 40,
  padY = 28,
  borderRadius = 9999,
  style,
}) => {
  return (
    <div
      style={{
        display: 'inline-block',
        color: textColor,
        background: fill,
        borderRadius,
        border: `1px solid ${borderColor}`,
        boxShadow: `
          0 4px 16px rgba(0,0,0,0.20),
          0 14px 34px rgba(0,0,0,0.24)
        `,
        backdropFilter: 'blur(18px) saturate(145%)',
        WebkitBackdropFilter: 'blur(18px)',
        padding: `${padY}px ${padX}px`,
        position: 'relative',
        overflow: 'hidden',
        ...style,
      }}
    >
      {/* Top inner highlight — Apple's signature glass edge */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '38%',
          background: 'linear-gradient(180deg, rgba(255,255,255,0.11) 0%, rgba(255,255,255,0.02) 62%, rgba(255,255,255,0) 100%)',
          borderRadius: `${borderRadius}px ${borderRadius}px 0 0`,
          pointerEvents: 'none',
        }}
      />
      {/* Bottom subtle reflection */}
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: '15%',
          right: '15%',
          height: '30%',
          background: 'linear-gradient(0deg, rgba(0,0,0,0.08) 0%, rgba(0,0,0,0) 100%)',
          borderRadius: `0 0 ${borderRadius}px ${borderRadius}px`,
          pointerEvents: 'none',
        }}
      />
      <span style={{ whiteSpace: 'nowrap', display: 'inline-block', textShadow: '0 1px 4px rgba(0,0,0,0.5), 0 0 8px rgba(0,0,0,0.2)' }}>{children}</span>
    </div>
  );
};
