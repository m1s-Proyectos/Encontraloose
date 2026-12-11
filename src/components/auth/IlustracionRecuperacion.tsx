export function IlustracionRecuperacion({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 360 240"
      className={className}
      fill="none"
      aria-hidden="true"
    >
      <circle cx="180" cy="124" r="96" fill="#134e4a" />
      <circle cx="180" cy="124" r="72" stroke="#2dd4bf" strokeOpacity="0.35" />
      <path stroke="#2dd4bf" strokeWidth="2.4" strokeLinecap="round" d="M46 118c18-16 32-10 42 4" />
      <path stroke="#f8fafc" strokeWidth="2.4" strokeLinecap="round" d="M314 118c-18-16-32-10-42 4" />
      <circle cx="86" cy="132" r="13" stroke="#f8fafc" strokeWidth="2.2" />
      <path
        d="M60 188c7-28 18-40 26-40s19 12 26 40"
        stroke="#f8fafc"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <circle cx="274" cy="132" r="13" stroke="#2dd4bf" strokeWidth="2.2" />
      <path
        d="M248 188c7-28 18-40 26-40s19 12 26 40"
        stroke="#2dd4bf"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        fill="#f8fafc"
        fillRule="evenodd"
        d="M180 46c-24 0-40 18-40 39 0 29 40 84 40 84s40-55 40-84c0-21-16-39-40-39Zm0 23a15 15 0 1 1 0 30 15 15 0 0 1 0-30Z"
      />
      <circle cx="180" cy="84" r="5.5" fill="#0d9488" />
      <circle cx="156" cy="196" r="9" stroke="#2dd4bf" strokeWidth="2.4" />
      <path d="M165 196h34" stroke="#2dd4bf" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M186 190v8M194 190v8" stroke="#2dd4bf" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  )
}
