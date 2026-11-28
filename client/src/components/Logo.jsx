export default function Logo({ size = 34, text = true }) {
  return (
    <div className="flex items-center gap-2.5">
      <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
        <defs>
          <linearGradient id="zg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#6d5efc" />
            <stop offset="1" stopColor="#a855f7" />
          </linearGradient>
        </defs>
        <rect width="64" height="64" rx="18" fill="url(#zg)" />
        <path d="M19 20h26v6L28 38h17v6H19v-6l17-12H19z" fill="#fff" />
      </svg>
      {text && <span className="text-2xl font-bold tracking-tight text-brand-900">ZUNO</span>}
    </div>
  );
}
