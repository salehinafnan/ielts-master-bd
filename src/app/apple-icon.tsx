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
        <svg width="132" height="132" viewBox="0 0 32 32" fill="none">
          <path d="M5.5 10.2L14.2 13.4V25.5L5.5 22.3V10.2Z" fill="#ffffff" />
          <path d="M26.5 10.2L17.8 13.4V25.5L26.5 22.3V10.2Z" fill="#ffffff" />
          <circle cx="16" cy="8" r="2.6" fill="#10B981" />
        </svg>
      </div>
    ),
    {
      ...size,
    }
  );
}
