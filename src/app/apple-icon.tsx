import { ImageResponse } from 'next/og';

export const size = {
  width: 180,
  height: 180,
};

export const contentType = 'image/png';

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#0a0a0a',
          borderRadius: 38,
        }}
      >
        <svg width="120" height="120" viewBox="0 0 32 32" fill="none">
          <path d="M16 5L26 25H6L16 5Z" fill="#ffffff" />
          <path d="M16 13L20.5 22H11.5L16 13Z" fill="#0a0a0a" />
          <circle cx="26" cy="6" r="2.4" fill="#10B981" />
        </svg>
      </div>
    ),
    {
      ...size,
    }
  );
}
