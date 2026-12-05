export function FolderIcon({ color = '#f7e2a8', className = '' }) {
  return (
    <svg className={`folder-svg ${className}`} viewBox="0 0 40 32" aria-hidden="true">
      <path
        d="M2 6 Q2 3.5 4.5 3.5 H15.5 L19 8.5 H35.5 Q38 8.5 38 11 V26.5 Q38 29 35.5 29 H4.5 Q2 29 2 26.5 Z"
        fill={color}
        stroke="#334e91"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M3 13 H37" stroke="#fffdf7" strokeWidth="1.6" opacity="0.75" />
      <path d="M5 7 H14.5" stroke="#fffdf7" strokeWidth="1.4" opacity="0.8" />
    </svg>
  )
}

export function PixelHeart({ color = '#f0a2b4', className = '' }) {
  return (
    <svg className={className} viewBox="0 0 24 22" aria-hidden="true">
      <path
        d="M12 20.5 L2.8 11.2 Q-0.2 8 2.2 4.8 Q4.5 2 7.5 3.4 L12 6.8 L16.5 3.4 Q19.5 2 21.8 4.8 Q24.2 8 21.2 11.2 Z"
        fill={color}
        stroke="#b85c70"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      <path d="M5.5 6.2 Q6.6 4.2 8.6 5" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" fill="none" opacity="0.85" />
    </svg>
  )
}

export function StarIcon({ color = '#f6d979', className = '' }) {
  return (
    <svg className={className} viewBox="0 0 40 40" aria-hidden="true">
      <path
        d="M20 2.5 L25 14 L37.5 15 L28 23.5 L31 36.5 L20 29.8 L9 36.5 L12 23.5 L2.5 15 L15 14 Z"
        fill={color}
        stroke="#d97883"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M17 11 L19 16" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" opacity="0.8" />
    </svg>
  )
}

export function CameraIcon({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 48 48" aria-hidden="true">
      <rect x="4" y="13" width="40" height="28" rx="6" fill="#f6c9d2" stroke="#334e91" strokeWidth="2.5" />
      <path d="M14 13 L17 7 H31 L34 13" fill="#f6c9d2" stroke="#334e91" strokeWidth="2.5" strokeLinejoin="round" />
      <circle cx="24" cy="27" r="9" fill="#d9d2ec" stroke="#334e91" strokeWidth="2.5" />
      <circle cx="24" cy="27" r="4" fill="#fdf8f0" stroke="#334e91" strokeWidth="2" />
      <circle cx="37" cy="19" r="2" fill="#d97883" />
    </svg>
  )
}

export function VideoIcon({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 48 48" aria-hidden="true">
      <rect x="4" y="11" width="30" height="26" rx="5" fill="#f6c9d2" stroke="#334e91" strokeWidth="2.5" />
      <path d="M34 20 L45 14 V34 L34 28 Z" fill="#d9d2ec" stroke="#334e91" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M10 11 L13 6 H25 L28 11" fill="#f6c9d2" stroke="#334e91" strokeWidth="2.5" strokeLinejoin="round" />
    </svg>
  )
}

export function MusicIcon({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 48 48" aria-hidden="true">
      <path d="M20 10 V32" stroke="#334e91" strokeWidth="3" strokeLinecap="round" />
      <path d="M20 10 L38 6 V28" stroke="#334e91" strokeWidth="3" strokeLinecap="round" fill="none" />
      <ellipse cx="14" cy="33" rx="7" ry="5" fill="#f6c9d2" stroke="#334e91" strokeWidth="2.5" />
      <ellipse cx="32" cy="29" rx="7" ry="5" fill="#f6c9d2" stroke="#334e91" strokeWidth="2.5" />
    </svg>
  )
}

export function BroadcastIcon({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 48 48" aria-hidden="true">
      <circle cx="24" cy="26" r="5" fill="#d9d2ec" stroke="#334e91" strokeWidth="2.5" />
      <path d="M15 17 Q24 9 33 17" stroke="#334e91" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M9 11 Q24 -1 39 11" stroke="#334e91" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M24 31 V42" stroke="#334e91" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  )
}

export function PlayIcon({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 32 32" aria-hidden="true">
      <path d="M9 5 L27 16 L9 27 Z" fill="currentColor" stroke="#334e91" strokeWidth="2" strokeLinejoin="round" />
    </svg>
  )
}
